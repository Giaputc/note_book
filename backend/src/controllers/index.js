'use strict';

const { CREATED, OK, SuccessResponse } = require('../core');
const { AccessService } = require('../services');
const { NoteController } = require('./note.controller');
const { WorkspaceController, NotebookController } = require('./workspace.controller');

class AccessController {
  // Step 11
  handlerRefreshToken = async (req, res, next) => {
    new SuccessResponse({
      message: 'Refresh token success!',
      metadata: await AccessService.handlerRefreshToken({
        refreshToken: req.refreshToken,
        user: req.user,
        keyStore: req.keyStore,
      }),
    }).send(res);
  };

  // Step 10
  logout = async (req, res, next) => {
    new SuccessResponse({
      message: 'Logout success!',
      metadata: await AccessService.logout(req.keyStore),
    }).send(res);
  };

  // Step 9
  login = async (req, res, next) => {
    new SuccessResponse({
      message: 'Login success!',
      metadata: await AccessService.login(req.body),
    }).send(res);
  };

  // Step 5
  signUp = async (req, res, next) => {
    new CREATED({
      message: 'Registered OK!',
      metadata: await AccessService.signUp(req.body),
      options: {
        limit: 10,
      },
    }).send(res);
  };
}

module.exports = {
  AccessController: new AccessController(),
  NoteController,
  WorkspaceController,
  NotebookController,
};
