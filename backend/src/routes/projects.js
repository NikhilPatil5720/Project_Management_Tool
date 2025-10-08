// src/routes/projects.js
import express from 'express';
import auth, { authorize } from '../middleware/auth.js';
import { 
  createProject, 
  getUserProjects, 
  getProject, 
  getProjectMembers,
  getAllProjects,
  getProjectAnalytics
} from '../controllers/projectController.js';

const router = express.Router();

// Admin routes
router.get('/admin/all', auth, authorize('Admin'), getAllProjects);
router.get('/admin/analytics', auth, authorize('Admin'), getProjectAnalytics);

// Regular routes
router.post('/', auth, createProject);
router.get('/', auth, getUserProjects);
router.get('/:id', auth, getProject);
router.get('/:id/members', auth, getProjectMembers);

export default router;
