'use strict';

const crypto = require('crypto');
const JWT = require('jsonwebtoken');
const { asyncHandler } = require('../utils');
const { AuthFailureError, NotFoundError } = require('../core');
const { keyTokenModel } = require('../models');
const config = require('../configs');

const HEADER = {
  API_KEY: 'x-api-key',
  CLIENT_ID: 'x-client-id',
  AUTHORIZATION: 'authorization',
  REFRESHTOKEN: 'x-rtoken-id',
};

// =========================
// Token utilities (server-managed key + opaque refresh token)
// =========================
const createAccessToken = (payload) => {
  return JWT.sign(payload, config.auth.accessTokenSecret, {
    expiresIn: config.auth.accessTokenExpiresIn,
  });
};

const createRefreshToken = () => {
  return crypto.randomBytes(64).toString('hex'); // opaque token
};

const hashToken = (token) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

const getRefreshTokenExpiresAt = () => {
  const days = Number(config.auth.refreshTokenExpiresDays) || 7;
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
};

const createTokenPair = async (payload) => {
  const accessToken = createAccessToken(payload);
  const refreshToken = createRefreshToken();
  return {
    accessToken,
    refreshToken,
    refreshTokenHash: hashToken(refreshToken),
    refreshTokenExpiresAt: getRefreshTokenExpiresAt(),
  };
};

const verifyAccessToken = (token) => {
  return JWT.verify(token, config.auth.accessTokenSecret);
};

// =========================
// Key token service helpers (dùng cho auth)
// =========================
const findByUserId = async (userId) => {
  return keyTokenModel.findOne({ user: userId });
};

const removeKeyById = async (id) => {
  return keyTokenModel.deleteOne({ _id: id });
};

const deleteKeyByUserId = async (userId) => {
  return keyTokenModel.deleteOne({ user: userId });
};

// =========================
// Authentication middleware
// - cần x-client-id
// - cần authorization (access token)
// =========================
const authentication = asyncHandler(async (req, res, next) => {
  const userId = req.headers[HEADER.CLIENT_ID];
  if (!userId) throw new AuthFailureError('Invalid Request (missing x-client-id)');

  const keyStore = await findByUserId(userId);
  if (!keyStore) throw new NotFoundError('Not found keyStore');

  const accessToken = req.headers[HEADER.AUTHORIZATION];
  if (!accessToken) throw new AuthFailureError('Invalid Request (missing authorization)');

  try {
    const decodeUser = verifyAccessToken(accessToken);
    if (userId !== String(decodeUser.userId)) {
      throw new AuthFailureError('Invalid UserId');
    }
    req.keyStore = keyStore;
    req.user = decodeUser;
    return next();
  } catch (error) {
    if (error instanceof AuthFailureError || error instanceof NotFoundError) throw error;
    throw new AuthFailureError('Invalid access token');
  }
});

// =========================
// Authentication V2 (Step 11)
// - dùng cho /handlerRefreshToken
// - nhận refresh token opaque qua x-rtoken-id
// - kiểm tra hash + reuse trong service
// =========================
const authenticationV2 = asyncHandler(async (req, res, next) => {
  const userId = req.headers[HEADER.CLIENT_ID];
  if (!userId) throw new AuthFailureError('Invalid Request (missing x-client-id)');

  const keyStore = await findByUserId(userId);
  if (!keyStore) throw new NotFoundError('Not found keyStore');

  const refreshToken = req.headers[HEADER.REFRESHTOKEN];
  if (refreshToken) {
    // Với refresh token opaque, không verify JWT; chỉ gắn vào req để service kiểm tra hash/reuse
    req.keyStore = keyStore;
    req.refreshToken = refreshToken;
    req.user = { userId };
    return next();
  }

  const accessToken = req.headers[HEADER.AUTHORIZATION];
  if (!accessToken) throw new AuthFailureError('Invalid Request (missing authorization)');

  try {
    const decodeUser = verifyAccessToken(accessToken);
    if (userId !== String(decodeUser.userId)) {
      throw new AuthFailureError('Invalid UserId');
    }
    req.keyStore = keyStore;
    req.user = decodeUser;
    return next();
  } catch (error) {
    if (error instanceof AuthFailureError || error instanceof NotFoundError) throw error;
    throw new AuthFailureError('Invalid access token');
  }
});

module.exports = {
  HEADER,
  createTokenPair,
  createAccessToken,
  createRefreshToken,
  hashToken,
  getRefreshTokenExpiresAt,
  verifyAccessToken,
  authentication,
  authenticationV2,
  findByUserId,
  removeKeyById,
  deleteKeyByUserId,
};
