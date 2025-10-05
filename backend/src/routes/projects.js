// src/routes/projects.js
import express from 'express';
import auth from '../middleware/auth.js';
import { createProject, getUserProjects, getProject, getProjectMembers } from '../controllers/projectController.js';

const router = express.Router();

router.post('/', auth, createProject);
router.get('/', auth, getUserProjects);
router.get('/:id', auth, getProject);
router.get('/:id/members', auth, getProjectMembers);

export default router;
