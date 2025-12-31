import express from 'express';
import { login, logout, me, register } from '../controllers/authController.js';
import { isAuthenticated } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.post('/login', login);
router.post('/register', register);

// Protected routes
router.post('/logout', isAuthenticated, logout);
router.get('/me', isAuthenticated, me);

export default router;
