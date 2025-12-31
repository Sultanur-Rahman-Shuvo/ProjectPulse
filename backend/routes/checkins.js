import express from 'express';
import { isAuthenticated, hasRole } from '../middleware/auth.js';
import {
    getProjectCheckIns,
    getMyCheckIns,
    checkWeeklyCheckIn,
    submitCheckIn,
} from '../controllers/checkinsController.js';

const router = express.Router();

// get check-ins for a project
router.get('/project/:projectId', isAuthenticated, getProjectCheckIns);

// get employee's check-ins
router.get('/my-checkins', hasRole('employee'), getMyCheckIns);

// check if employee has submitted check-in for current week
router.get('/check/:projectId', hasRole('employee'), checkWeeklyCheckIn);

// submit weekly check-in
router.post('/', hasRole('employee'), submitCheckIn);

export default router;
