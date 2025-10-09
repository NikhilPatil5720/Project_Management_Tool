import express from 'express';
import { getDashboardStats } from '../controllers/dashboardController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// GET /api/dashboard/stats
router.get('/stats', verifyToken, getDashboardStats);

export default router;
