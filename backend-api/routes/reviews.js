const express = require('express');
const router = express.Router();
const reviewService = require('../services/review.service');
const validate = require('../middleware/validate');
const { createReviewSchema, getReviewsByAnimeSchema, updateReviewSchema, reviewIdSchema } = require('../schemas/review.schema');
const { authenticateToken } = require('../middleware/auth');
const JSend = require('../jsend');
const { generalApiLimiter } = require('../middleware/rateLimiter');

// GET /api/v1/reviews/anime/:anime_id - Get all reviews for a specific anime
router.get('/anime/:anime_id', validate(getReviewsByAnimeSchema), async (req, res, next) => {
	try {
		const result = await reviewService.getReviewsByAnimeId(req.params.anime_id);
		res.json(JSend.success(result));
	} catch (error) {
		next(error);
	}
});

// POST /api/v1/reviews - Create a new review
router.post('/', generalApiLimiter, authenticateToken, validate(createReviewSchema), async (req, res, next) => {
	try {
		const result = await reviewService.createReview(req.user.id, req.body);
		res.status(201).json(JSend.success(result));
	} catch (error) {
		next(error);
	}
});

// PATCH /api/v1/reviews/:review_id - Update your own review
// ✨ FIX: authenticateToken is now applied only to this route.
router.patch('/:review_id', generalApiLimiter, authenticateToken, validate(updateReviewSchema), async (req, res, next) => {
	try {
		const result = await reviewService.updateReview(req.user.id, req.params.review_id, req.body);
		res.json(JSend.success(result));
	} catch (error) {
		next(error);
	}
});

// DELETE /api/v1/reviews/:review_id - Delete your own review
router.delete('/:review_id', authenticateToken, validate(reviewIdSchema), async (req, res, next) => {
	try {
		await reviewService.deleteReview(req.user.id, req.params.review_id);
		res.status(200).json(JSend.success(null, 'Review deleted successfully.'));
	} catch (error) {
		next(error);
	}
});

module.exports = router;
