// const express = require('express');
// const router = express.Router({ mergeParams: true });
// const auth = require('../middleware/auth');
// const { getBoardsForProject, createBoard } = require('../controllers/boardController');

// router.get('/:projectId/boards', auth, getBoardsForProject);
// router.post('/:projectId/boards', auth, createBoard);

// module.exports = router;


//es module
// src/routes/boards.js
import express from 'express';
import auth from '../middleware/auth.js';
import { getBoardsForProject, createBoard, updateBoard, deleteBoard } from '../controllers/boardController.js';

const router = express.Router({ mergeParams: true });

// GET /api/projects/:projectId/boards
router.get('/:projectId/boards', auth, getBoardsForProject);

// POST /api/projects/:projectId/boards
router.post('/:projectId/boards', auth, createBoard);

// PUT /api/boards/:boardId
router.put('/:boardId', auth, updateBoard);

// DELETE /api/boards/:boardId
router.delete('/:boardId', auth, deleteBoard);

export default router;
