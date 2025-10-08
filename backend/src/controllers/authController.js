// const User = require('../models/User');
// const jwt = require('jsonwebtoken');
// const JWT_SECRET = process.env.JWT_SECRET;

// // debug register
// exports.register = async (req, res) => {
//   const { name, email, password } = req.body;
//   try {
//     console.log('Register called with:', { name, email });
//     let existing = await User.findOne({ email });
//     if (existing) {
//       console.log('Register failed — user exists:', email);
//       return res.status(400).json({ message: 'User exists' });
//     }
//     const user = new User({ name, email, password });
//     const saved = await user.save();
//     console.log('User saved to DB:', { id: saved._id.toString(), email: saved.email });
//     const token = jwt.sign({ id: saved._id }, JWT_SECRET, { expiresIn: '7d' });
//     return res.json({ token, user: { id: saved._id, name: saved.name, email: saved.email } });
//   } catch (err) {
//     console.error('Register error:', err);
//     return res.status(500).json({ message: 'Server error' });
//   }
// };


// exports.login = async (req, res) => {
//   const { email, password } = req.body;
//   try {
//     const user = await User.findOne({ email });
//     if (!user) return res.status(400).json({ message: 'Invalid credentials' });
//     const ok = await user.comparePassword(password);
//     if (!ok) return res.status(400).json({ message: 'Invalid credentials' });
//     const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
//     res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
//   } catch (err) {
//     res.status(500).json({ message: 'Server error' });
//   }
// };





//es module syntax
// src/controllers/authController.js
import User from '../models/User.js';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET;

// Register function
export const register = async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'User already exists' });

    const user = new User({ name, email, password });
    await user.save();

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ 
      token, 
      user: { id: user._id, name: user.name, email: user.email },
      role: user.role 
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Login function
export const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const ok = await user.comparePassword(password);
    if (!ok) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ 
      token, 
      user: { id: user._id, name: user.name, email: user.email },
      role: user.role 
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
