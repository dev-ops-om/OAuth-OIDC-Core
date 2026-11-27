import { Router } from 'express';
import * as controller from './auth.controller.js';
import { authenticate } from './auth.middleware.js';

const router = Router();

// ── Public routes (no token needed) ─────────────────────────────────────
router.post('/register',                controller.register);
router.post('/login',                   controller.login);
router.get( '/verify-email/:token',     controller.verifyEmail);
router.post('/refresh-token',           controller.refreshToken);
router.post('/forgot-password',         controller.forgotPassword);
router.put( '/reset-password/:token',   controller.resetPassword);

// ── Protected routes (valid accessToken required) ────────────────────────
router.get( '/me',      authenticate, controller.getMe);
router.post('/logout',  authenticate, controller.logout);

export default router;