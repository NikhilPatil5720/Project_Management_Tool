// src/routes/teams.js
import express from 'express';
import auth, { authorize } from '../middleware/auth.js';
import {
  createTeam,
  getTeams,
  getTeam,
  updateTeam,
  deleteTeam,
  addTeamMember,
  removeTeamMember,
  getMyTeams
} from '../controllers/teamController.js';

const router = express.Router();

// Admin-only routes
router.route('/')
  .get(auth, authorize('Admin'), getTeams)
  .post(auth, authorize('Admin'), createTeam);

// User routes
router.get('/my-teams', auth, getMyTeams);

// Team-specific routes
router.route('/:id')
  .get(auth, getTeam)
  .put(auth, authorize('Admin'), updateTeam)
  .delete(auth, authorize('Admin'), deleteTeam);

// Team member management
router.post('/:id/members', auth, addTeamMember);
router.delete('/:id/members/:userId', auth, removeTeamMember);

export default router;