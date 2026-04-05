const ApiError = require('../api-error');
const Joi = require('joi');

const validate = (schemas) => (req, res, next) => {
	// NEW: Add this check at the beginning.
	// This prevents the server from crashing if a route uses 'validate' without a schema.
	if (!schemas) {
		console.error("Validation Error: The 'validate' middleware was called without a schema on a route.");
		return next(new ApiError(500, 'Server configuration error: Missing validation schema.'));
	}

	const validations = [];

	// Validate req.params if schema is provided
	if (schemas.params) {
		validations.push(schemas.params.validateAsync(req.params));
	}

	// Validate req.body if schema is provided
	if (schemas.body) {
		validations.push(schemas.body.validateAsync(req.body));
	}

	// Validate req.query if schema is provided
	if (schemas.query) {
		validations.push(schemas.query.validateAsync(req.query));
	}

	Promise.all(validations)
		.then(() => {
			next();
		})
		.catch((error) => {
			const errorMessage = error.details ? error.details[0].message : 'Invalid input';
			next(new ApiError(400, errorMessage));
		});
};

module.exports = validate;
