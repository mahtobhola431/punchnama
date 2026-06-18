import { Router } from 'express';
import { influencerDashboard, writerDashboard, adminDashboard, adminUsers, toggleUserActive, flagContent } from '../controllers/dashboard.controller';
import { authenticate, authorize } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

router.use(authenticate);

router.get('/influencer', authorize('INFLUENCER'), asyncHandler(influencerDashboard));
router.get('/writer', authorize('WRITER'), asyncHandler(writerDashboard));
router.get('/admin', authorize('ADMIN'), asyncHandler(adminDashboard));
router.get('/admin/users', authorize('ADMIN'), asyncHandler(adminUsers));
router.patch('/admin/users/:userId/toggle', authorize('ADMIN'), asyncHandler(toggleUserActive));
router.patch('/admin/flag/:model/:id', authorize('ADMIN'), asyncHandler(flagContent));

export default router;
