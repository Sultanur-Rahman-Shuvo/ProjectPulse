import express from 'express';
import { isAuthenticated, hasRole } from '../middleware/auth.js';
import {
    getProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject,
    recalculateProjectHealth,
} from '../controllers/projectsController.js';

const router = express.Router();

// get all projects (role-based filtering)
router.get('/', isAuthenticated, getProjects);

// get single project
router.get('/:id', isAuthenticated, getProjectById);

// create project (admin only)
router.post('/', hasRole('admin'), createProject);

// update project (admin only)
router.put('/:id', hasRole('admin'), updateProject);

// delete project (admin only)
router.delete('/:id', hasRole('admin'), deleteProject);

// recalculate project health score
router.post('/:id/calculate-health', isAuthenticated, recalculateProjectHealth);

export default router;
