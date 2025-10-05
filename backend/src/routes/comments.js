// const express = require('express');
// const router = express.Router();
// const auth = require('../middleware/auth');
// const { getComments, addComment } = require('../controllers/commentController');

// router.get('/task/:taskId', auth, getComments);
// router.post('/task/:taskId', auth, addComment);

// module.exports = router;


// src/routes/comments.js
import express from 'express';
import auth from '../middleware/auth.js';
import { getComments, addComment } from '../controllers/commentController.js';

const router = express.Router();

router.get('/tasks/:taskId/comments', auth, getComments);
router.post('/tasks/:taskId/comments', auth, addComment);

export default router;
