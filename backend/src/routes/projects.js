// src/routes/projects.js
import express from 'express';
import auth, { authorize } from '../middleware/auth.js';
import { 
  createProject, 
  getUserProjects, 
  getProject, 
  getProjectMembers,
  getAllProjects,
  getProjectAnalytics,
  addProjectMember,
  removeProjectMember,
  searchUsers,
  deleteProject
} from '../controllers/projectController.js';

const router = express.Router();

// Admin routes
router.get('/admin/all', auth, authorize('Admin'), getAllProjects);
router.get('/admin/analytics', auth, authorize('Admin'), getProjectAnalytics);
router.delete('/admin/:id', auth, authorize('Admin'), deleteProject);

// User search route
router.get('/search-users', auth, searchUsers);

// Regular routes
router.post('/', auth, createProject);
router.get('/', auth, getUserProjects);
router.get('/:id', auth, getProject);
router.get('/:id/members', auth, getProjectMembers);

// Member management routes
router.post('/:id/members', auth, addProjectMember);
router.delete('/:id/members/:userId', auth, removeProjectMember);

export default router;
