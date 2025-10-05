// src/models/Task.js
import mongoose from 'mongoose';

const TaskSchema = new mongoose.Schema({
  board: { type: mongoose.Schema.Types.ObjectId, ref: 'Board', required: true },
  title: { type: String, required: true },
  description: String,
  assignees: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  position: { type: Number, default: 0 },
  dueDate: Date,
  labels: [String],
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['todo', 'in_progress', 'review', 'done'],
    default: 'todo'
  },
  attachments: [{
    fileName: String,
    fileUrl: String,
    uploadedAt: Date,
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  }]
}, { timestamps: true });

export default mongoose.model('Task', TaskSchema);
