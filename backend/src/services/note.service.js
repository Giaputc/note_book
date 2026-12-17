'use strict';

const { noteModel, notebookModel, workspaceModel } = require('../models');
const { BadRequestError, NotFoundError } = require('../core');
const { getInfoData } = require('../utils');
const { Types } = require('mongoose');

const NOTE_FIELDS = ['_id','owner','workspace','notebook','parent','title','topic','content','contentFormat','isPinned','deletedAt','color','tags','folder','createdAt','updatedAt'];
const toObjectId = (id) => (Types.ObjectId.isValid(id) ? new Types.ObjectId(id) : null);

// Lấy tất cả node con cháu của một page (dùng cho thêm/sửa/xóa trên sơ đồ).
async function findDescendants(userId, rootId, { onlyActive = false } = {}) {
  const filter = { owner: userId };
  if (onlyActive) filter.deletedAt = null;
  const descendants = [];
  let cursor = [toObjectId(rootId)];
  while (cursor.length && descendants.length < 10000) {
    const children = await noteModel.find({ ...filter, parent: { $in: cursor } }).select('_id').lean();
    cursor = children.map((c) => c._id);
    descendants.push(...cursor);
  }
  return descendants;
}

async function assertWorkspace(userId, workspaceId) {
  if (!workspaceId) return null;
  const id = toObjectId(workspaceId);
  if (!id) throw new BadRequestError('Invalid workspace id');
  const ws = await workspaceModel.findOne({ _id: id, members: userId }).lean();
  if (!ws) throw new NotFoundError('Workspace not found');
  return id;
}
async function assertNotebook(userId, notebookId) {
  if (!notebookId) return null;
  const id = toObjectId(notebookId);
  if (!id) throw new BadRequestError('Invalid notebook id');
  const nb = await notebookModel.findOne({ _id: id, owner: userId, deletedAt: null }).lean();
  if (!nb) throw new NotFoundError('Notebook not found');
  return { id, nb };
}

class NoteService {
  static async createNote({ userId, payload }) {
    const { title = '', topic = '', content = '', tags, folder, contentFormat } = payload || {};
    let workspace = null;
    let notebook = null;
    if (payload?.notebookId) {
      const r = await assertNotebook(userId, payload.notebookId);
      notebook = r.id;
      workspace = r.nb.workspace;
    } else if (payload?.workspaceId) {
      workspace = await assertWorkspace(userId, payload.workspaceId);
    }

    let parent = null;
    if (payload?.parentId) {
      const pid = toObjectId(payload.parentId);
      if (!pid) throw new BadRequestError('Invalid parent id');
      const p = await noteModel.findOne({ _id: pid, owner: userId, deletedAt: null }).lean();
      if (!p) throw new NotFoundError('Parent note not found');
      parent = pid;
      // Node con mặc định nằm cùng notebook/workspace với node cha.
      if (!notebook && p.notebook) notebook = p.notebook;
      if (!workspace && p.workspace) workspace = p.workspace;
    }

    const note = await noteModel.create({
      owner: userId,
      workspace,
      notebook,
      parent,
      title,
      topic,
      content,
      contentFormat: contentFormat === 'markdown' ? 'markdown' : 'html',
      ...(typeof payload?.color === 'string' && payload.color.trim() ? { color: payload.color.trim() } : {}),
      ...(Array.isArray(tags) ? { tags: tags.filter((t) => typeof t === 'string').map((t) => t.trim()).filter(Boolean).slice(0, 20) } : {}),
      ...(typeof folder === 'string' ? { folder: folder.trim() || null } : {}),
    });

    return getInfoData({ fields: NOTE_FIELDS, object: note.toObject() });
  }

  static async listNotes({ userId, query = {} }) {
    const { q, tag, folder, pinned } = query;
    const filter = { owner: userId, deletedAt: null };

    if (query.workspaceId) {
      const ws = await assertWorkspace(userId, query.workspaceId);
      filter.workspace = ws;
    }
    if (query.notebookId) {
      const nb = await assertNotebook(userId, query.notebookId);
      filter.notebook = nb.id;
    }
    if (query.parentId !== undefined) {
      if (query.parentId === 'root' || query.parentId === '') {
        filter.parent = null; // chỉ các page gốc của notebook
      } else {
        const pid = toObjectId(query.parentId);
        if (!pid) throw new BadRequestError('Invalid parent id');
        filter.parent = pid;
      }
    }
    if (typeof tag === 'string' && tag.trim()) filter.tags = tag.trim();
    if (typeof folder === 'string' && folder.trim()) filter.folder = folder.trim();
    if (pinned === 'true') filter.isPinned = true;
    if (pinned === 'false') filter.isPinned = false;

    if (typeof q === 'string' && q.trim()) {
      const keyword = q.trim().slice(0, 100);
      const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { title: { $regex: escaped, $options: 'i' } },
        { content: { $regex: escaped, $options: 'i' } },
      ];
    }

    const limit = Math.min(Math.max(parseInt(query.limit, 10) || 20, 1), 100);
    const pageRaw = parseInt(query.page, 10);
    const skipRaw = parseInt(query.skip, 10);
    const page = Number.isFinite(pageRaw) && pageRaw > 0 ? pageRaw : (Number.isFinite(skipRaw) && skipRaw >= 0 ? Math.floor(skipRaw / limit) + 1 : 1);
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      noteModel.find(filter).sort({ isPinned: -1, updatedAt: -1 }).skip(skip).limit(limit).lean(),
      noteModel.countDocuments(filter),
    ]);

    const totalPages = Math.max(Math.ceil(total / limit), 1);
    return {
      items: items.map((n) => getInfoData({ fields: NOTE_FIELDS, object: n })),
      total, limit, skip, page, totalPages,
    };
  }

  static async getNote({ userId, noteId }) {
    const id = toObjectId(noteId);
    if (!id) throw new BadRequestError('Invalid note id');
    const note = await noteModel.findOne({ _id: id, owner: userId, deletedAt: null }).lean();
    if (!note) throw new NotFoundError('Note not found');
    return getInfoData({ fields: NOTE_FIELDS, object: note });
  }

  static async updateNote({ userId, noteId, payload }) {
    const id = toObjectId(noteId);
    if (!id) throw new BadRequestError('Invalid note id');
    const note = await noteModel.findOne({ _id: id, owner: userId, deletedAt: null });
    if (!note) throw new NotFoundError('Note not found');

    const { title, topic, content, isPinned, tags, folder, contentFormat, notebookId, workspaceId, parentId } = payload || {};
    const updates = {};
    if (title !== undefined) { if (typeof title !== 'string') throw new BadRequestError('title must be a string'); updates.title = title.trim(); }
    if (topic !== undefined) { if (typeof topic !== 'string') throw new BadRequestError('topic must be a string'); updates.topic = topic.trim(); }
    if (content !== undefined) { if (typeof content !== 'string') throw new BadRequestError('content must be a string'); updates.content = content; }
    if (isPinned !== undefined) { if (typeof isPinned !== 'boolean') throw new BadRequestError('isPinned must be a boolean'); updates.isPinned = isPinned; }
    if (contentFormat !== undefined) {
      if (!['html', 'markdown'].includes(contentFormat)) throw new BadRequestError('contentFormat must be html or markdown');
      updates.contentFormat = contentFormat;
    }
    if (payload?.color !== undefined) {
      if (typeof payload.color !== 'string') throw new BadRequestError('color must be a string');
      updates.color = payload.color.trim() || '#0ea5e9';
    }
    if (tags !== undefined) {
      if (!Array.isArray(tags)) throw new BadRequestError('tags must be an array');
      updates.tags = tags.filter((t) => typeof t === 'string').map((t) => t.trim()).filter(Boolean).slice(0, 20);
    }
    if (folder !== undefined) {
      if (folder !== null && typeof folder !== 'string') throw new BadRequestError('folder must be a string or null');
      updates.folder = typeof folder === 'string' ? (folder.trim() || null) : null;
    }
    if (notebookId !== undefined) {
      if (notebookId === null || notebookId === '') { updates.notebook = null; }
      else {
        const r = await assertNotebook(userId, notebookId);
        updates.notebook = r.id;
        updates.workspace = r.nb.workspace; // keep consistent
      }
    } else if (workspaceId !== undefined) {
      if (workspaceId === null || workspaceId === '') { updates.workspace = null; }
      else { updates.workspace = await assertWorkspace(userId, workspaceId); }
    }
    if (parentId !== undefined) {
      if (parentId === null || parentId === '') {
        updates.parent = null; // đưa node về gốc
      } else {
        const pid = toObjectId(parentId);
        if (!pid) throw new BadRequestError('Invalid parent id');
        if (String(pid) === String(id)) throw new BadRequestError('Không thể cho node vào chính nó');
        const p = await noteModel.findOne({ _id: pid, owner: userId, deletedAt: null }).lean();
        if (!p) throw new NotFoundError('Parent note not found');
        const descendants = await findDescendants(userId, id);
        if (descendants.some((d) => String(d) === String(pid))) throw new BadRequestError('Không thể di chuyển node vào node con của nó');
        updates.parent = pid;
        if (notebookId === undefined && workspaceId === undefined) {
          if (p.notebook) updates.notebook = p.notebook;
          if (p.workspace) updates.workspace = p.workspace;
        }
      }
    }

    if (Object.keys(updates).length === 0) return getInfoData({ fields: NOTE_FIELDS, object: note.toObject() });
    Object.assign(note, updates);
    await note.save();
    return getInfoData({ fields: NOTE_FIELDS, object: note.toObject() });
  }

  static async trashNote({ userId, noteId }) {
    const id = toObjectId(noteId);
    if (!id) throw new BadRequestError('Invalid note id');
    const note = await noteModel.findOne({ _id: id, owner: userId, deletedAt: null });
    if (!note) throw new NotFoundError('Note not found');
    const descendants = await findDescendants(userId, id, { onlyActive: true });
    const ids = [id, ...descendants];
    await noteModel.updateMany({ _id: { $in: ids }, owner: userId }, { $set: { deletedAt: new Date() } });
    return { deleted: true, _id: String(id), affected: ids.length };
  }

  static async listTrash({ userId, query = {} }) {
    const limit = Math.min(Math.max(parseInt(query.limit, 10) || 20, 1), 100);
    const pageRaw = parseInt(query.page, 10);
    const skipRaw = parseInt(query.skip, 10);
    const page = Number.isFinite(pageRaw) && pageRaw > 0 ? pageRaw : (Number.isFinite(skipRaw) && skipRaw >= 0 ? Math.floor(skipRaw / limit) + 1 : 1);
    const skip = (page - 1) * limit;
    const filter = { owner: userId, deletedAt: { $ne: null } };
    if (query.workspaceId) { filter.workspace = await assertWorkspace(userId, query.workspaceId); }
    if (query.notebookId) { const nb = await assertNotebook(userId, query.notebookId); filter.notebook = nb.id; }

    const [items, total] = await Promise.all([
      noteModel.find(filter).sort({ deletedAt: -1 }).skip(skip).limit(limit).lean(),
      noteModel.countDocuments(filter),
    ]);
    const totalPages = Math.max(Math.ceil(total / limit), 1);
    return { items: items.map((n) => getInfoData({ fields: NOTE_FIELDS, object: n })), total, limit, skip, page, totalPages };
  }

  static async restoreNote({ userId, noteId }) {
    const id = toObjectId(noteId);
    if (!id) throw new BadRequestError('Invalid note id');
    const note = await noteModel.findOne({ _id: id, owner: userId, deletedAt: { $ne: null } });
    if (!note) throw new NotFoundError('Trashed note not found');
    const oldDeletedAt = note.deletedAt;
    const descendants = await findDescendants(userId, id);
    const ids = [id, ...descendants];
    await noteModel.updateMany(
      { _id: { $in: ids }, owner: userId, deletedAt: oldDeletedAt },
      { $set: { deletedAt: null } }
    );
    const restored = await noteModel.findById(id).lean();
    return getInfoData({ fields: NOTE_FIELDS, object: restored });
  }

  static async deleteNotePermanently({ userId, noteId }) {
    const id = toObjectId(noteId);
    if (!id) throw new BadRequestError('Invalid note id');
    const note = await noteModel.findOne({ _id: id, owner: userId, deletedAt: { $ne: null } });
    if (!note) throw new NotFoundError('Trashed note not found');
    const descendants = await findDescendants(userId, id);
    const ids = [id, ...descendants];
    await noteModel.deleteMany({ _id: { $in: ids }, owner: userId });
    return { deleted: true, permanent: true, _id: String(id), affected: ids.length };
  }
}

module.exports = { NoteService };
