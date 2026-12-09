'use strict';

const mongoose = require('mongoose');

const DOCUMENT_NAME_SHOP = 'Shop';
const COLLECTION_NAME_SHOP = 'Shops';

const DOCUMENT_NAME_KEY = 'Key';
const COLLECTION_NAME_KEY = 'Keys';

// =========================
// Shop model (Step 5)
// =========================
const shopSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      maxLength: 150,
    },
    email: {
      type: String,
      unique: true,
      trim: true,
      required: true,
    },
    password: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'inactive',
    },
    verify: {
      type: Boolean,
      default: false,
    },
    roles: {
      type: Array,
      default: [],
    },
  },
  {
    timestamps: true,
    collection: COLLECTION_NAME_SHOP,
  }
);

// =========================
// KeyToken / Session model (Step 10/11 - nâng cấp bảo mật)
// - Không lưu privateKey trong DB
// - Access token ký bằng secret server (env)
// - Refresh token là opaque random string, chỉ lưu HASH trong DB
// =========================
const keyTokenSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: DOCUMENT_NAME_SHOP,
    },
    refreshTokenHash: {
      type: String,
      required: true, // hash của refresh token hiện tại
    },
    refreshTokensUsed: {
      type: Array,
      default: [], // hash các refresh token đã dùng (phát hiện reuse)
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    userAgent: {
      type: String,
      default: null,
    },
    ip: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: COLLECTION_NAME_KEY,
  }
);

const shopModel = mongoose.model(DOCUMENT_NAME_SHOP, shopSchema);
const keyTokenModel = mongoose.model(DOCUMENT_NAME_KEY, keyTokenSchema);

module.exports = {
  shopModel,
  keyTokenModel,
};
