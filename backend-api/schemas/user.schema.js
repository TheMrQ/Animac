const Joi = require('joi');

/**
 * Schema for updating a user's profile.
 * Allows updating email or avatar_url.
 */
const updateUserSchema = {
	body: Joi.object({
		email: Joi.string().email(),
		avatar_url: Joi.string().uri().allow('', null),
	}).min(1), // Requires at least one field to update
};

module.exports = {
	updateUserSchema,
};
