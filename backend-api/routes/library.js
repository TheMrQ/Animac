const express = require('express');
const router = express.Router();
const libraryService = require('../services/library.service');
const validate = require('../middleware/validate');
const { addAnimeToLibrarySchema, updateLibraryEntrySchema, libraryParamsSchema } = require('../schemas/library.schema');
const { authenticateToken } = require('../middleware/auth');
const JSend = require('../jsend');
const { generalApiLimiter } = require('../middleware/rateLimiter');
// Protect all routes in this file with the authentication middleware
router.use(authenticateToken);

// GET /api/v1/library/stats - Get statistics for the user's library
router.get('/stats', async (req, res, next) => {
    try {
        const result = await libraryService.getLibraryStats(req.user.id);
        res.json(JSend.success(result));
    } catch (error) {
        next(error);
    }
});
// POST /api/v1/library - Add an anime to the user's library
router.post('/', generalApiLimiter, validate(addAnimeToLibrarySchema), async (req, res, next) => {
	try {
		const result = await libraryService.addAnime(req.user.id, req.body);
		res.status(201).json(JSend.success(result));
	} catch (error) {
		next(error);
	}
});

// GET /api/v1/library - Get the user's entire library
router.get('/', async (req, res, next) => {
	try {
		const result = await libraryService.getUserLibrary(req.user.id);
		res.json(JSend.success(result));
	} catch (error) {
		next(error);
	}
});

// PATCH /api/v1/library/:anime_id - Update an anime in the library
router.patch('/:anime_id', generalApiLimiter, validate(updateLibraryEntrySchema), async (req, res, next) => {
	try {
		const result = await libraryService.updateEntry(req.user.id, req.params.anime_id, req.body);
		res.json(JSend.success(result));
	} catch (error) {
		next(error);
	}
});

// DELETE /api/v1/library/:anime_id - Remove an anime from the library
router.delete('/:anime_id', validate(libraryParamsSchema), async (req, res, next) => {
	try {
		await libraryService.removeAnime(req.user.id, req.params.anime_id);
		res.status(200).json(JSend.success(null, 'Anime removed from library successfully.'));
	} catch (error) {
		next(error);
	}
});

module.exports = router;
