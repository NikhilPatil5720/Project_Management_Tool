// routes/users.js
import express from 'express';
import User from '../models/User.js'; // your Mongoose user model
import  authMiddleware  from '../middleware/auth.js'; // if you want auth

const router = express.Router();

// GET /api/users
router.get('/', authMiddleware, async (req, res) => {
  try {
    const users = await User.find({}, '_id name email'); // return only necessary fields
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to load users' });
  }
});

export default router;
