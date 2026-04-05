const express = require('express');
const router = express.Router();
const userService = require('../services/user.service');
const validate = require('../middleware/validate');
const { updateUserSchema } = require('../schemas/user.schema');
const { authenticateToken } = require('../middleware/auth');
const JSend = require('../jsend');
const { generalApiLimiter } = require('../middleware/rateLimiter');

// All profile actions require a user to be logged in.
router.use(authenticateToken);

// GET /api/v1/users/profile - Get the current user's profile
router.get('/profile', async (req, res, next) => {
	try {
		// The user ID comes from the JWT token, not from URL params.
		const result = await userService.getProfile(req.user.id);
		res.json(JSend.success(result));
	} catch (error) {
		next(error);
	}
});

// PATCH /api/v1/users/profile - Update the current user's profile
router.patch('/profile', validate(updateUserSchema), async (req, res, next) => {
	try {
		const result = await userService.updateProfile(req.user.id, req.body);
		res.json(JSend.success(result));
	} catch (error) {
		next(error);
	}
});

module.exports = router;
