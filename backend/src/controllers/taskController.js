// src/controllers/taskController.js
import Task from '../models/Task.js';

export const getTasksForBoard = async (req, res) => {
  const tasks = await Task.find({ board: req.params.boardId })
    .populate('assignees', 'name email')
    .sort('position');
  res.json(tasks);
};

export const createTask = async (req, res) => {
  const body = {
    board: req.params.boardId,
    title: req.body.title,
    description: req.body.description || '',
    assignees: req.body.assignees || [],
    position: req.body.position || 0,
    dueDate: req.body.dueDate
  };
  const task = new Task(body);
  await task.save();
  res.json(task);
};

export const updateTask = async (req, res) => {
  const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true })
    .populate('assignees', 'name email');
  if (!task) return res.status(404).json({ message: 'Not found' });
  res.json(task);
};

export const moveTask = async (req, res) => {
  const { toBoardId, position } = req.body;
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: 'Not found' });
  task.board = toBoardId;
  task.position = position;
  await task.save();
  res.json(task);
};

export const uploadAttachment = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const attachment = {
      fileName: req.file.originalname,
      fileUrl: `/uploads/${req.file.filename}`,
      uploadedAt: new Date(),
      uploadedBy: req.user._id
    };

    task.attachments = task.attachments || [];
    task.attachments.push(attachment);
    await task.save();

    res.json(attachment);
  } catch (error) {
    console.error('File upload error:', error);
    res.status(500).json({ message: 'Failed to upload file' });
  }
};
