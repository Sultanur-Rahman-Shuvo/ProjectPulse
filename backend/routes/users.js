import express from 'express';
import { hasRole } from '../middleware/auth.js';
import { getUsers, getUsersByRole } from '../controllers/usersController.js';

const router = express.Router();

// get all users (admin only)
router.get('/', hasRole('admin'), getUsers);

// get users by role (admin only)
router.get('/role/:role', hasRole('admin'), getUsersByRole);

export default router;