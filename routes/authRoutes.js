import express from 'express';
import { authUser, registerAdmin, refreshToken, logoutUser } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/login', authUser);
router.post('/register-admin', registerAdmin);
// For refresh, typically it's a separate mechanism, but here we'll secure it with the current token (slide expiration)
router.post('/refresh', protect, refreshToken);
router.post('/logout', logoutUser);

export default router;
