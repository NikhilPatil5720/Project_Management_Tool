
import express from 'express';
import auth from '../middleware/auth.js';
import { getComments, addComment } from '../controllers/commentController.js';

const router = express.Router();

router.get('/tasks/:taskId/comments', auth, getComments);
router.post('/tasks/:taskId/comments', auth, addComment);

export default router;
