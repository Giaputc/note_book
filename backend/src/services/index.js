'use strict';

const bcrypt = require('bcryptjs');

const { shopModel, keyTokenModel } = require('../models');
const { createTokenPair, hashToken } = require('../auth');
const { getInfoData } = require('../utils');
const {
  BadRequestError,
  AuthFailureError,
  ConflictRequestError,
  ForbiddenError,
} = require('../core');
const { NoteService } = require('./note.service');
const { WorkspaceService, NotebookService } = require('./workspace.service');

const RoleShop = {
  SHOP: 'SHOP',
  WRITER: 'WRITER',
  EDITOR: 'EDITOR',
  ADMIN: 'ADMIN',
};

// =========================
// KeyToken service (session/token store)
// =========================
class KeyTokenService {
  static async createKeyToken({ userId, refreshTokenHash, refreshTokenExpiresAt, userAgent = null, ip = null }) {
    // upsert style (1 session hiện tại / user cho bản demo; có thể mở rộng multi-session)
    const filter = { user: userId };
    const update = {
      refreshTokenHash,
      refreshTokensUsed: [],
      expiresAt: refreshTokenExpiresAt,
      userAgent,
      ip,
    };
    const options = { upsert: true, new: true };

    const tokens = await keyTokenModel.findOneAndUpdate(filter, update, options);
    return tokens ? tokens._id : null;
  }

  static async findByUserId(userId) {
    return keyTokenModel.findOne({ user: userId });
  }

  static async removeKeyById(id) {
    return keyTokenModel.deleteOne({ _id: id });
  }

  static async deleteKeyByUserId(userId) {
    return keyTokenModel.deleteOne({ user: userId });
  }
}

// =========================
// Access service (Step 5,9,10,11)
// =========================
class AccessService {
  // Step 11: handler refresh token
  static async handlerRefreshToken({ refreshToken, user, keyStore }) {
    const { userId } = user;
    const refreshTokenHash = hashToken(refreshToken);

    // Phát hiện refresh token đã từng được dùng -> có thể bị leak/reuse
    if ((keyStore.refreshTokensUsed || []).includes(refreshTokenHash)) {
      await KeyTokenService.deleteKeyByUserId(userId);
      throw new ForbiddenError('Something wrong happened! Please relogin');
    }

    if (keyStore.refreshTokenHash !== refreshTokenHash) {
      throw new AuthFailureError('Shop not registered');
    }

    if (keyStore.expiresAt && new Date(keyStore.expiresAt).getTime() < Date.now()) {
      await KeyTokenService.deleteKeyByUserId(userId);
      throw new AuthFailureError('Refresh token expired. Please relogin');
    }

    if (!keyStore.refreshTokenHash) {
      await KeyTokenService.deleteKeyByUserId(userId);
      throw new AuthFailureError('Session invalid. Please relogin');
    }

    const foundShop = await ShopService.findById({ userId });
    if (!foundShop) throw new AuthFailureError('Shop not registered');

    // Tạo cặp token mới và rotate refresh token (lưu hash)
    const tokens = await createTokenPair({ userId: String(foundShop._id), email: foundShop.email });

    await keyStore.updateOne({
      $set: {
        refreshTokenHash: tokens.refreshTokenHash,
        expiresAt: tokens.refreshTokenExpiresAt,
      },
      $addToSet: {
        refreshTokensUsed: refreshTokenHash, // hash token cũ đưa vào danh sách đã dùng
      },
    });

    return {
      user: { userId: String(foundShop._id), email: foundShop.email },
      tokens: {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      },
    };
  }

  // Step 10: logout
  static async logout(keyStore) {
    return KeyTokenService.removeKeyById(keyStore._id);
  }

  // Step 9: login
  static async login({ email, password }) {
    const foundShop = await ShopService.findByEmail({ email });
    if (!foundShop) throw new BadRequestError('Shop not registered');

    const match = await bcrypt.compare(password, foundShop.password);
    if (!match) throw new AuthFailureError('Authentication error');

    const tokens = await createTokenPair({ userId: String(foundShop._id), email: foundShop.email });

    await KeyTokenService.createKeyToken({
      userId: foundShop._id,
      refreshTokenHash: tokens.refreshTokenHash,
      refreshTokenExpiresAt: tokens.refreshTokenExpiresAt,
    });

    return {
      shop: getInfoData({ fields: ['_id', 'name', 'email'], object: foundShop }),
      tokens: {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      },
    };
  }

  // Step 5: sign up
  static async signUp({ name, email, password }) {
    const holderShop = await shopModel.findOne({ email }).lean();
    if (holderShop) {
      throw new ConflictRequestError('Shop already registered!');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const newShop = await shopModel.create({
      name,
      email,
      password: passwordHash,
      roles: [RoleShop.SHOP],
    });

    if (newShop) {
      const tokens = await createTokenPair({ userId: String(newShop._id), email: newShop.email });

      const keyStore = await KeyTokenService.createKeyToken({
        userId: newShop._id,
        refreshTokenHash: tokens.refreshTokenHash,
        refreshTokenExpiresAt: tokens.refreshTokenExpiresAt,
      });

      if (!keyStore) {
        throw new BadRequestError('keyStore error');
      }

      return {
        shop: getInfoData({ fields: ['_id', 'name', 'email'], object: newShop }),
        tokens: {
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
        },
      };
    }

    return {
      code: 200,
      metadata: null,
    };
  }
}

class ShopService {
  static async findByEmail({ email, select = { email: 1, password: 1, name: 1, status: 1, roles: 1 } }) {
    return shopModel.findOne({ email }).select(select).lean();
  }

  static async findById({ userId, select = { email: 1, name: 1, status: 1, roles: 1 } }) {
    return shopModel.findById(userId).select(select).lean();
  }
}

module.exports = {
  AccessService,
  KeyTokenService,
  ShopService,
  NoteService,
  WorkspaceService,
  NotebookService,
};
