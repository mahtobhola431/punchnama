import { Router } from 'express';
import { createProject, getProjects, getProject, updateProject, inviteWriter, signNDA } from '../controllers/project.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { asyncHandler } from '../middleware/errorHandler';
import { projectSchema, updateProjectSchema, inviteWriterSchema } from '../utils/schemas';

const router = Router();

router.use(authenticate);

router.get('/', asyncHandler(getProjects));
router.post('/', authorize('INFLUENCER'), validate(projectSchema), asyncHandler(createProject));
router.get('/:id', asyncHandler(getProject));
router.patch('/:id', authorize('INFLUENCER'), validate(updateProjectSchema), asyncHandler(updateProject));
router.post('/:id/invite', authorize('INFLUENCER'), validate(inviteWriterSchema), asyncHandler(inviteWriter));
router.post('/:id/nda', authorize('WRITER'), asyncHandler(signNDA));

export default router;
