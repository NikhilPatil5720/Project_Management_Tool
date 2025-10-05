// src/models/Project.js
import mongoose from 'mongoose';

const MemberSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  role: { type: String, enum: ['admin','member'], default: 'member' }
}, { _id: false });

const ProjectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  members: [MemberSchema]
}, { timestamps: true });

export default mongoose.model('Project', ProjectSchema);
