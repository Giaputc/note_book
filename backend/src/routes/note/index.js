'use strict';

const express = require('express');
const { NoteController } = require('../../controllers');
const { asyncHandler } = require('../../utils');
const { authentication } = require('../../auth');

const router = express.Router();

// All note routes require authentication
router.use(authentication);

// List & search notes (q, tag, folder, pinned, limit, skip)
router.get('/', asyncHandler(NoteController.listNotes));

// Trash
router.get('/trash', asyncHandler(NoteController.listTrash));
router.post('/:id/restore', asyncHandler(NoteController.restoreNote));
router.delete('/:id/permanent', asyncHandler(NoteController.deleteNotePermanently));

// CRUD
router.post('/', asyncHandler(NoteController.createNote));
router.get('/:id', asyncHandler(NoteController.getNote));
router.patch('/:id', asyncHandler(NoteController.updateNote));
router.delete('/:id', asyncHandler(NoteController.trashNote));

module.exports = router;
