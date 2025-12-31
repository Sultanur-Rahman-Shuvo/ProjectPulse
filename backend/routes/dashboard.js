import express from 'express';
import { hasRole } from '../middleware/auth.js';
import { getAdminStats, getEmployeeStats, getClientStats } from '../controllers/dashboardController.js';

const router = express.Router();

// admin dashboard stats
router.get('/admin', hasRole('admin'), getAdminStats);

// employee dashboard stats
router.get('/employee', hasRole('employee'), getEmployeeStats);

// client dashboard stats
router.get('/client', hasRole('client'), getClientStats);

export default router;
