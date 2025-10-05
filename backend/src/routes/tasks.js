// src/routes/tasks.js
import express from 'express';
import auth from '../middleware/auth.js';
import multer from 'multer';
import { getTasksForBoard, createTask, updateTask, moveTask, uploadAttachment } from '../controllers/taskController.js';

const storage = multer.diskStorage({
  destination: './uploads/',
  filename: function(req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage: storage });
const router = express.Router();

router.get('/board/:boardId', auth, getTasksForBoard);
router.post('/board/:boardId', auth, createTask);
router.put('/:id', auth, updateTask);
router.put('/:id/move', auth, moveTask);
router.post('/:id/attachments', auth, upload.single('file'), uploadAttachment);

export default router;
