'use strict';

const { OK, CREATED, SuccessResponse } = require('../core');
const { NoteService } = require('../services');

class NoteController {
  createNote = async (req, res) => {
    new CREATED({
      message: 'Create note success!',
      metadata: await NoteService.createNote({
        userId: req.user.userId,
        payload: req.body,
      }),
    }).send(res);
  };

  listNotes = async (req, res) => {
    new OK({
      message: 'List notes success!',
      metadata: await NoteService.listNotes({
        userId: req.user.userId,
        query: req.query,
      }),
    }).send(res);
  };

  getNote = async (req, res) => {
    new OK({
      message: 'Get note success!',
      metadata: await NoteService.getNote({
        userId: req.user.userId,
        noteId: req.params.id,
      }),
    }).send(res);
  };

  updateNote = async (req, res) => {
    new OK({
      message: 'Update note success!',
      metadata: await NoteService.updateNote({
        userId: req.user.userId,
        noteId: req.params.id,
        payload: req.body,
      }),
    }).send(res);
  };

  trashNote = async (req, res) => {
    new OK({
      message: 'Move note to trash success!',
      metadata: await NoteService.trashNote({
        userId: req.user.userId,
        noteId: req.params.id,
      }),
    }).send(res);
  };

  listTrash = async (req, res) => {
    new OK({
      message: 'List trash success!',
      metadata: await NoteService.listTrash({
        userId: req.user.userId,
        query: req.query,
      }),
    }).send(res);
  };

  restoreNote = async (req, res) => {
    new OK({
      message: 'Restore note success!',
      metadata: await NoteService.restoreNote({
        userId: req.user.userId,
        noteId: req.params.id,
      }),
    }).send(res);
  };

  deleteNotePermanently = async (req, res) => {
    new OK({
      message: 'Delete note permanently success!',
      metadata: await NoteService.deleteNotePermanently({
        userId: req.user.userId,
        noteId: req.params.id,
      }),
    }).send(res);
  };
}

module.exports = { NoteController: new NoteController() };
