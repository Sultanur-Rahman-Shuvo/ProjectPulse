import express from 'express';
import { isAuthenticated, hasRole } from '../middleware/auth.js';
import {
    getProjectRisks,
    getAllRisks,
    getRisksByStatus,
    createRisk,
    updateRisk,
    deleteRisk,
} from '../controllers/risksController.js';

const router = express.Router();

// get risks for a project
router.get('/project/:projectId', isAuthenticated, getProjectRisks);

// get all risks (admin only)
router.get('/all', hasRole('admin'), getAllRisks);

// get risks by status
router.get('/status/:status', hasRole('admin'), getRisksByStatus);

// create risk
router.post('/', hasRole('employee', 'admin'), createRisk);

// update risk status
router.put('/:id', hasRole('employee', 'admin'), updateRisk);

// delete risk
router.delete('/:id', hasRole('admin'), deleteRisk);

export default router;
