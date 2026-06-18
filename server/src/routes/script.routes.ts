import { Router } from 'express';
import { createScript, getScripts, getScript, getMyScripts, updateScript, createOrder, verifyOrder } from '../controllers/script.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { asyncHandler } from '../middleware/errorHandler';
import { scriptSchema, updateScriptSchema, verifyPaymentSchema } from '../utils/schemas';

const router = Router();

router.get('/', authenticate, asyncHandler(getScripts));
router.get('/mine', authenticate, authorize('WRITER'), asyncHandler(getMyScripts));
router.post('/', authenticate, authorize('WRITER'), validate(scriptSchema), asyncHandler(createScript));
router.get('/:id', authenticate, asyncHandler(getScript));
router.patch('/:id', authenticate, authorize('WRITER'), validate(updateScriptSchema), asyncHandler(updateScript));
router.post('/:id/order', authenticate, authorize('INFLUENCER', 'WRITER'), asyncHandler(createOrder));
router.post('/:id/verify', authenticate, validate(verifyPaymentSchema), asyncHandler(verifyOrder));

export default router;
