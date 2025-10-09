// const jwt = require('jsonwebtoken');
// const User = require('../models/User');
// const JWT_SECRET = process.env.JWT_SECRET;

// module.exports = async (req, res, next) => {
//   const authHeader = req.headers.authorization || '';
//   const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
//   if (!token) return res.status(401).json({ message: 'No token' });

//   try {
//     const payload = jwt.verify(token, JWT_SECRET);
//     req.user = await User.findById(payload.id).select('-password');
//     if (!req.user) return res.status(401).json({ message: 'Invalid token' });
//     next();
//   } catch (err) {
//     return res.status(401).json({ message: 'Token invalid' });
//   }
// };







// backend/src/middleware/auth.js
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const JWT_SECRET = process.env.JWT_SECRET;

export default async function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
  if (!token) return res.status(401).json({ message: 'No token' });

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = await User.findById(payload.id).select('-password');
    if (!req.user) return res.status(401).json({ message: 'Invalid token' });
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token invalid' });
  }
}

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: `User role ${req.user.role} is not authorized to access this route` });
    }
    next();
  };
};

// Export verifyToken as an alias for the default auth middleware
export const verifyToken = authMiddleware;
