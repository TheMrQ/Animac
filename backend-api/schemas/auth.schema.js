const Joi = require('joi');

const registerSchema = Joi.object({
	username: Joi.string().alphanum().min(3).max(30).required(),
	email: Joi.string().email().required(),
	password: Joi.string().min(6).required(),
	avatar_url: Joi.string().uri().optional().allow(null, ''),
});

const loginSchema = Joi.object({
	username: Joi.string().required(),
	password: Joi.string().required(),
});

module.exports = {
	registerSchema,
	loginSchema,
};
