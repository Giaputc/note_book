'use strict';

const { workspaceModel, notebookModel, noteModel } = require('../models');
const { BadRequestError, NotFoundError } = require('../core');
const { getInfoData } = require('../utils');
const { Types } = require('mongoose');

const toId = (id) => (Types.ObjectId.isValid(id) ? new Types.ObjectId(id) : null);
const WS_FIELDS = ['_id','name','description','color','owner','members','createdAt','updatedAt'];
const NB_FIELDS = ['_id','workspace','owner','name','topic','description','color','deletedAt','createdAt','updatedAt'];

class WorkspaceService {
  static async create({ userId, payload }) {
    const name = String(payload?.name || '').trim();
    if (!name) throw new BadRequestError('Workspace name is required');
    const ws = await workspaceModel.create({
      name,
      description: String(payload?.description || '').trim(),
      ...(typeof payload?.color === 'string' && payload.color.trim() ? { color: payload.color.trim() } : {}),
      owner: userId,
      members: [userId],
    });
    return getInfoData({ fields: WS_FIELDS, object: ws.toObject() });
  }

  static async update({ userId, workspaceId, payload }) {
    await WorkspaceService.getOwnedOrMember({ userId, workspaceId });
    const updates = {};
    if (payload?.name !== undefined) {
      const name = String(payload.name).trim();
      if (!name) throw new BadRequestError('Workspace name is required');
      updates.name = name;
    }
    if (payload?.description !== undefined) updates.description = String(payload.description || '').trim();
    if (payload?.color !== undefined) {
      if (typeof payload.color !== 'string') throw new BadRequestError('color must be a string');
      updates.color = payload.color.trim() || '#2563eb';
    }
    const ws = await workspaceModel.findOneAndUpdate(
      { _id: toId(workspaceId), members: userId },
      { $set: updates },
      { new: true }
    ).lean();
    if (!ws) throw new NotFoundError('Workspace not found');
    return getInfoData({ fields: WS_FIELDS, object: ws });
  }

  static async list({ userId }) {
    const items = await workspaceModel.find({ members: userId }).sort({ updatedAt: -1 }).lean();
    return items.map((x) => getInfoData({ fields: WS_FIELDS, object: x }));
  }

  static async getOwnedOrMember({ userId, workspaceId }) {
    const id = toId(workspaceId);
    if (!id) throw new BadRequestError('Invalid workspace id');
    const ws = await workspaceModel.findOne({ _id: id, members: userId }).lean();
    if (!ws) throw new NotFoundError('Workspace not found');
    return ws;
  }
}

class NotebookService {
  static async create({ userId, payload }) {
    const workspaceId = toId(payload?.workspaceId);
    if (!workspaceId) throw new BadRequestError('workspaceId is required');
    await WorkspaceService.getOwnedOrMember({ userId, workspaceId });
    const name = String(payload?.name || '').trim();
    if (!name) throw new BadRequestError('Notebook name is required');
    const nb = await notebookModel.create({
      workspace: workspaceId,
      owner: userId,
      name,
      topic: String(payload?.topic || '').trim(),
      description: String(payload?.description || '').trim(),
      ...(typeof payload?.color === 'string' && payload.color.trim() ? { color: payload.color.trim() } : {}),
    });
    return getInfoData({ fields: NB_FIELDS, object: nb.toObject() });
  }

  static async list({ userId, query }) {
    const filter = { owner: userId, deletedAt: null };
    if (query?.workspaceId) {
      const wsId = toId(query.workspaceId);
      if (!wsId) throw new BadRequestError('Invalid workspace id');
      await WorkspaceService.getOwnedOrMember({ userId, workspaceId: wsId });
      filter.workspace = wsId;
    }
    const items = await notebookModel.find(filter).sort({ updatedAt: -1 }).lean();
    return items.map((x) => getInfoData({ fields: NB_FIELDS, object: x }));
  }

  static async get({ userId, notebookId }) {
    const id = toId(notebookId);
    if (!id) throw new BadRequestError('Invalid notebook id');
    const nb = await notebookModel.findOne({ _id: id, owner: userId, deletedAt: null }).lean();
    if (!nb) throw new NotFoundError('Notebook not found');
    return getInfoData({ fields: NB_FIELDS, object: nb });
  }

  static async update({ userId, notebookId, payload }) {
    const id = toId(notebookId);
    if (!id) throw new BadRequestError('Invalid notebook id');
    const nb = await notebookModel.findOne({ _id: id, owner: userId, deletedAt: null });
    if (!nb) throw new NotFoundError('Notebook not found');
    if (payload?.name !== undefined) {
      const name = String(payload.name).trim();
      if (!name) throw new BadRequestError('Notebook name is required');
      nb.name = name;
    }
    if (payload?.topic !== undefined) nb.topic = String(payload.topic || '').trim();
    if (payload?.description !== undefined) nb.description = String(payload.description || '').trim();
    if (payload?.color !== undefined) nb.color = String(payload.color || '').trim() || nb.color;
    await nb.save();
    return getInfoData({ fields: NB_FIELDS, object: nb.toObject() });
  }

  static async remove({ userId, notebookId }) {
    const id = toId(notebookId);
    if (!id) throw new BadRequestError('Invalid notebook id');
    const nb = await notebookModel.findOne({ _id: id, owner: userId, deletedAt: null });
    if (!nb) throw new NotFoundError('Notebook not found');
    nb.deletedAt = new Date();
    await nb.save();
    // soft-delete pages inside notebook
    await noteModel.updateMany({ owner: userId, notebook: id, deletedAt: null }, { $set: { deletedAt: new Date() } });
    return { deleted: true, _id: String(id) };
  }
}

module.exports = { WorkspaceService, NotebookService };
