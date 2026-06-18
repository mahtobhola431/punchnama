import { Router } from 'express';
import { createSuggestion, getSuggestions, reviewSuggestion, addComment } from '../controllers/suggestion.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { asyncHandler } from '../middleware/errorHandler';
import { suggestionSchema, reviewSuggestionSchema, commentSchema } from '../utils/schemas';

const router = Router({ mergeParams: true });

router.use(authenticate);

router.get('/', asyncHandler(getSuggestions));
router.post('/', authorize('WRITER'), validate(suggestionSchema), asyncHandler(createSuggestion));
router.patch('/:suggestionId/review', authorize('INFLUENCER'), validate(reviewSuggestionSchema), asyncHandler(reviewSuggestion));
router.post('/:suggestionId/comments', validate(commentSchema), asyncHandler(addComment));

export default router;
