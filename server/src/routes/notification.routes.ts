import { Router } from 'express';
import { getNotifications, markRead } from '../controllers/notification.controller';
import { authenticate } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

router.use(authenticate);
router.get('/', asyncHandler(getNotifications));
router.patch('/read-all', asyncHandler(markRead));

export default router;
