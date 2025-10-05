// src/controllers/commentController.js
import Comment from '../models/Comment.js';

export const getComments = async (req, res) => {
  try {
    const comments = await Comment.find({ task: req.params.taskId })
      .populate('author', 'name email')
      .sort('createdAt');
    res.json(comments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to load comments' });
  }
};

export const addComment = async (req, res) => {
  try {
    const comment = new Comment({
      task: req.params.taskId,
      author: req.user._id,
      message: req.body.message
    });
    await comment.save();
    await comment.populate('author', 'name email');
    res.json(comment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to add comment' });
  }
};
