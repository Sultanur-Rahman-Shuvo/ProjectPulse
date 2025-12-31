import express from 'express';
import { isAuthenticated, hasRole } from '../middleware/auth.js';
import {
    getProjectFeedback,
    getMyFeedback,
    checkWeeklyFeedback,
    submitFeedback,
} from '../controllers/feedbackController.js';

const router = express.Router();

// get feedback for a project
router.get('/project/:projectId', isAuthenticated, getProjectFeedback);

// get client's feedback
router.get('/my-feedback', hasRole('client'), getMyFeedback);

// check if client has submitted feedback for current week
router.get('/check/:projectId', hasRole('client'), checkWeeklyFeedback);

// submit weekly feedback
router.post('/', hasRole('client'), submitFeedback);

export default router;
