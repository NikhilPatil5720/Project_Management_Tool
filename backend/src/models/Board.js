// src/models/Board.js
import mongoose from 'mongoose';

const BoardSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  name: { type: String, required: true },
  position: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model('Board', BoardSchema);
