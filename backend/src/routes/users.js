// routes/users.js
import express from 'express';
import {
  getUserProfile,
  updateUserProfile,
  changePassword,
  getUsers,
  updateUserRole,
  deleteUser,
  getUserAnalytics,
} from '../controllers/userController.js';
import authMiddleware, { authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/profile').get(authMiddleware, getUserProfile).put(authMiddleware, updateUserProfile);
router.put('/change-password', authMiddleware, changePassword);

// Admin routes
router.route('/').get(authMiddleware, authorize('Admin'), getUsers);
router.get('/admin/analytics', authMiddleware, authorize('Admin'), getUserAnalytics);
router
  .route('/:id')
  .delete(authMiddleware, authorize('Admin'), deleteUser)
  .put(authMiddleware, authorize('Admin'), updateUserRole);

export default router;
