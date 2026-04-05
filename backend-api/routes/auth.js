const express = require('express');
const router = express.Router();
const authService = require('../services/auth.service');
const { registerSchema, loginSchema } = require('../schemas/auth.schema');
const validate = require('../middleware/validate');
const JSend = require('../jsend');
const { authLimiter } = require('../middleware/rateLimiter');

router.post('/register', authLimiter, validate(registerSchema), async (req, res, next) => {
	try {
		const result = await authService.register(req.body);
		res.status(201).json(JSend.success(result));
	} catch (error) {
		next(error);
	}
});

router.post('/login', authLimiter, validate(loginSchema), async (req, res, next) => {
	try {
		const result = await authService.login(req.body);
		res.status(200).json(JSend.success(result));
	} catch (error) {
		next(error);
	}
});

module.exports = router;
