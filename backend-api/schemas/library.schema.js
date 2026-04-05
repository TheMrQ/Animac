const Joi = require('joi');

// Schema for adding a new anime to the library
const addAnimeToLibrarySchema = {
	body: Joi.object({
		anime_id: Joi.number().integer().min(1).required(),
		status: Joi.string().valid('watching', 'completed', 'planned', 'on_hold', 'dropped').default('planned'),
		personalRating: Joi.number().min(0).max(10).optional(),
		isFavorite: Joi.boolean().optional(),
	}),
};

// Schema for updating an existing library entry
const updateLibraryEntrySchema = {
	params: Joi.object({
		anime_id: Joi.number().integer().min(1).required(),
	}),
	body: Joi.object({
		status: Joi.string().valid('watching', 'completed', 'planned', 'on_hold', 'dropped'),
		// Use camelCase to match the API request style
		personalRating: Joi.number().min(0).max(10).allow(null),
		isFavorite: Joi.boolean(),
	}).min(1),
};

// Schema for routes that only need an anime_id from the URL
const libraryParamsSchema = {
	params: Joi.object({
		anime_id: Joi.number().integer().min(1).required(),
	}),
};

module.exports = {
	addAnimeToLibrarySchema,
	updateLibraryEntrySchema,
	libraryParamsSchema,
};
