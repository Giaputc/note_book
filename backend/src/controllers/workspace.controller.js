'use strict';

const { OK, CREATED } = require('../core');
const { WorkspaceService, NotebookService } = require('../services');

class WorkspaceController {
  create = async (req, res) => {
    new CREATED({ message: 'Create workspace success!', metadata: await WorkspaceService.create({ userId: req.user.userId, payload: req.body }) }).send(res);
  };
  list = async (req, res) => {
    new OK({ message: 'List workspaces success!', metadata: await WorkspaceService.list({ userId: req.user.userId }) }).send(res);
  };
  update = async (req, res) => {
    new OK({ message: 'Update workspace success!', metadata: await WorkspaceService.update({ userId: req.user.userId, workspaceId: req.params.id, payload: req.body }) }).send(res);
  };
}

class NotebookController {
  create = async (req, res) => {
    new CREATED({ message: 'Create notebook success!', metadata: await NotebookService.create({ userId: req.user.userId, payload: req.body }) }).send(res);
  };
  list = async (req, res) => {
    new OK({ message: 'List notebooks success!', metadata: await NotebookService.list({ userId: req.user.userId, query: req.query }) }).send(res);
  };
  get = async (req, res) => {
    new OK({ message: 'Get notebook success!', metadata: await NotebookService.get({ userId: req.user.userId, notebookId: req.params.id }) }).send(res);
  };
  update = async (req, res) => {
    new OK({ message: 'Update notebook success!', metadata: await NotebookService.update({ userId: req.user.userId, notebookId: req.params.id, payload: req.body }) }).send(res);
  };
  remove = async (req, res) => {
    new OK({ message: 'Delete notebook success!', metadata: await NotebookService.remove({ userId: req.user.userId, notebookId: req.params.id }) }).send(res);
  };
}

module.exports = {
  WorkspaceController: new WorkspaceController(),
  NotebookController: new NotebookController(),
};
