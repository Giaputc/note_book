'use strict';

const mongoose = require('mongoose');

const DOCUMENT_NAME_SHOP = 'Shop';
const COLLECTION_NAME_SHOP = 'Shops';
const DOCUMENT_NAME_KEY = 'Key';
const COLLECTION_NAME_KEY = 'Keys';
const DOCUMENT_NAME_NOTE = 'Note';
const COLLECTION_NAME_NOTE = 'Notes';
const DOCUMENT_NAME_WORKSPACE = 'Workspace';
const COLLECTION_NAME_WORKSPACE = 'Workspaces';
const DOCUMENT_NAME_NOTEBOOK = 'Notebook';
const COLLECTION_NAME_NOTEBOOK = 'Notebooks';

// =========================
// Shop model (Step 5)
// =========================
const shopSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, maxLength: 150 },
    email: { type: String, unique: true, trim: true, required: true },
    password: { type: String, required: true },
    status: { type: String, enum: ['active', 'inactive'], default: 'inactive' },
    verify: { type: Boolean, default: false },
    roles: { type: Array, default: [] },
  },
  { timestamps: true, collection: COLLECTION_NAME_SHOP }
);

// =========================
// KeyToken / Session model
// =========================
const keyTokenSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: DOCUMENT_NAME_SHOP },
    refreshTokenHash: { type: String, required: true },
    refreshTokensUsed: { type: Array, default: [] },
    expiresAt: { type: Date, required: true },
    userAgent: { type: String, default: null },
    ip: { type: String, default: null },
  },
  { timestamps: true, collection: COLLECTION_NAME_KEY }
);

// =========================
// Workspace model (multi-tenancy)
// =========================
const workspaceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxLength: 120 },
    description: { type: String, trim: true, default: '', maxLength: 500 },
    color: { type: String, trim: true, default: '#2563eb', maxLength: 20 },
    owner: { type: mongoose.Schema.Types.ObjectId, required: true, ref: DOCUMENT_NAME_SHOP, index: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: DOCUMENT_NAME_SHOP }],
  },
  { timestamps: true, collection: COLLECTION_NAME_WORKSPACE }
);
workspaceSchema.index({ owner: 1, createdAt: -1 });

// =========================
// Notebook model (topic)
// =========================
const notebookSchema = new mongoose.Schema(
  {
    workspace: { type: mongoose.Schema.Types.ObjectId, required: true, ref: DOCUMENT_NAME_WORKSPACE, index: true },
    owner: { type: mongoose.Schema.Types.ObjectId, required: true, ref: DOCUMENT_NAME_SHOP, index: true },
    name: { type: String, required: true, trim: true, maxLength: 120 },
    topic: { type: String, trim: true, default: '', maxLength: 120 },
    description: { type: String, trim: true, default: '', maxLength: 500 },
    color: { type: String, trim: true, default: '#7c3aed', maxLength: 20 },
    deletedAt: { type: Date, default: null, index: true },
  },
  { timestamps: true, collection: COLLECTION_NAME_NOTEBOOK }
);
notebookSchema.index({ workspace: 1, deletedAt: 1, updatedAt: -1 });

// =========================
// Page / Note model (document in notebook)
// =========================
const noteSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, required: true, ref: DOCUMENT_NAME_SHOP, index: true },
    workspace: { type: mongoose.Schema.Types.ObjectId, ref: DOCUMENT_NAME_WORKSPACE, default: null, index: true },
    notebook: { type: mongoose.Schema.Types.ObjectId, ref: DOCUMENT_NAME_NOTEBOOK, default: null, index: true },
    parent: { type: mongoose.Schema.Types.ObjectId, ref: DOCUMENT_NAME_NOTE, default: null, index: true },
    title: { type: String, trim: true, default: '', maxLength: 200 },
    topic: { type: String, trim: true, default: '', maxLength: 200 },
    content: { type: String, default: '', maxLength: 100000 },
    contentFormat: { type: String, enum: ['html', 'markdown'], default: 'html' },
    isPinned: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date, default: null, index: true },
    color: { type: String, trim: true, default: '#0ea5e9', maxLength: 20 },
    tags: { type: [String], default: [] },
    folder: { type: String, trim: true, default: null },
  },
  { timestamps: true, collection: COLLECTION_NAME_NOTE }
);
noteSchema.index({ owner: 1, deletedAt: 1, isPinned: -1, updatedAt: -1 });
noteSchema.index({ owner: 1, notebook: 1, deletedAt: 1, updatedAt: -1 });
noteSchema.index({ owner: 1, parent: 1, deletedAt: 1 });
noteSchema.index({ owner: 1, title: 'text', content: 'text' });

const shopModel = mongoose.model(DOCUMENT_NAME_SHOP, shopSchema);
const keyTokenModel = mongoose.model(DOCUMENT_NAME_KEY, keyTokenSchema);
const workspaceModel = mongoose.model(DOCUMENT_NAME_WORKSPACE, workspaceSchema);
const notebookModel = mongoose.model(DOCUMENT_NAME_NOTEBOOK, notebookSchema);
const noteModel = mongoose.model(DOCUMENT_NAME_NOTE, noteSchema);

module.exports = {
  shopModel,
  keyTokenModel,
  workspaceModel,
  notebookModel,
  noteModel,
  // alias for "Page"
  pageModel: noteModel,
};
