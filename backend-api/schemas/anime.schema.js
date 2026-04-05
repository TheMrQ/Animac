const Joi = require('joi');

// This schema defines all the allowed query parameters for filtering and sorting
const getAnimesSchema = {
	query: Joi.object({
		page: Joi.number().integer().min(1).default(1),
		limit: Joi.number().integer().min(1).max(100).default(10),
		genre: Joi.string().optional(),
		theme: Joi.string().optional(),
		demographic: Joi.string().optional(),
		status: Joi.string().optional(),
		season: Joi.string().optional(),
		year: Joi.number().integer().optional(),
		studio: Joi.string().optional(),
		sort_by: Joi.string().valid('popularity', 'rank', 'score', 'members', 'favorites', 'title').default('popularity'),
		sort_order: Joi.string().valid('asc', 'desc').optional(),
	}),
};

const getAnimeByIdSchema = {
	params: Joi.object({
		id: Joi.number().integer().min(1).required(),
	}),
};

const searchAnimesSchema = {
	query: Joi.object({
		query: Joi.string().min(1).required(),
	}),
};

module.exports = {
	getAnimesSchema, // Make sure to export the new schema
	getAnimeByIdSchema,
	searchAnimesSchema,
};
