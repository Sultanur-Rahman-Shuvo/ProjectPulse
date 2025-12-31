import express from 'express';
import { isAuthenticated } from '../middleware/auth.js';
import { getProjectActivities } from '../controllers/activitiesController.js';

const router = express.Router();

// get activities for a project
router.get('/project/:projectId', isAuthenticated, getProjectActivities);

export default router;
