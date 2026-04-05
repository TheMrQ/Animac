const express = require('express');
const router = express.Router();
const animeService = require('../services/anime.service');
const validate = require('../middleware/validate');
const { authenticateToken, authorizeAdmin } = require('../middleware/auth');
const { getAnimesSchema, getAnimeByIdSchema, searchAnimesSchema } = require('../schemas/anime.schema.js');
const JSend = require('../jsend');
const Joi = require('joi');
const { generalApiLimiter } = require('../middleware/rateLimiter');

// GET /api/v1/animes (Get all animes with pagination)
router.get('/', validate(getAnimesSchema), async (req, res, next) => {
	try {
		const result = await animeService.getAllAnimes(req.query);
		res.json(JSend.success(result));
	} catch (error) {
		next(error);
	}
});

// GET /api/v1/animes/search
router.get('/search', generalApiLimiter, validate(searchAnimesSchema), async (req, res, next) => {
	try {
		const result = await animeService.searchAnimes(req.query.query);
		res.json(JSend.success(result));
	} catch (error) {
		next(error);
	}
});

// GET /api/v1/animes/:id (Get anime by ID)
router.get('/:id', validate(getAnimeByIdSchema), async (req, res, next) => {
	try {
		const result = await animeService.getAnimeById(req.params.id);
		res.json(JSend.success(result));
	} catch (error) {
		next(error);
	}
});

// DELETE /api/v1/animes/:id

router.delete('/:id', authenticateToken, authorizeAdmin, validate(getAnimeByIdSchema), async (req, res, next) => {
	try {
		const deletedAnime = await animeService.deleteAnimeById(req.params.id);

		const successMessage = `Anime '${deletedAnime.title}' deleted successfully.`;

		res.status(200).json(JSend.success(null, successMessage));
	} catch (error) {
		next(error);
	}
});

// Add a simple validation schema for the new route
const fetchAnimeSchema = {
	body: Joi.object({
		malId: Joi.number().integer().min(1).required(),
	}),
};

// Add the new POST route
router.post('/', validate(fetchAnimeSchema), async (req, res, next) => {
	try {
		const result = await animeService.getAndSaveAnimeByMalId(req.body.malId);
		res.status(201).json(JSend.success(result));
	} catch (error) {
		next(error);
	}
});

// GET /api/v1/animes/:id/related - Get related anime
router.get('/:id/related', validate(getAnimeByIdSchema), async (req, res, next) => {
    try {
        const result = await animeService.getRelatedAnime(req.params.id);
        res.json(JSend.success(result));
    } catch (error) {
        next(error);
    }
});

module.exports = router;
