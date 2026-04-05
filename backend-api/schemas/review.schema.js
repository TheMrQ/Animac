const Joi = require('joi');

/**
 * Schema for creating a new review.
 * Requires an anime_id and a rating.
 */
const createReviewSchema = {
	body: Joi.object({
		anime_id: Joi.number().integer().min(1).required(),
		rating: Joi.number().min(0).max(10).required(),
		comment: Joi.string().optional().allow('', null),
	}),
};

/**
 * Schema for fetching all reviews for a specific anime.
 * Validates the anime_id from the URL parameters.
 */
const getReviewsByAnimeSchema = {
	params: Joi.object({
		anime_id: Joi.number().integer().min(1).required(),
	}),
};

/**
 * Schema for updating an existing review.
 * Validates the review_id and ensures at least one field is being updated.
 */
const updateReviewSchema = {
	params: Joi.object({
		review_id: Joi.number().integer().min(1).required(),
	}),
	body: Joi.object({
		rating: Joi.number().min(0).max(10),
		comment: Joi.string().optional().allow('', null),
	}).min(1), // Requires at least one field to be updated
};

/**
 * Schema for actions that only require a review_id from the URL.
 */
const reviewIdSchema = {
	params: Joi.object({
		review_id: Joi.number().integer().min(1).required(),
	}),
};

module.exports = {
	createReviewSchema,
	getReviewsByAnimeSchema,
	updateReviewSchema,
	reviewIdSchema,
};
