const express = require('express');
const router = express.Router();
const animeService = require('../services/anime.service');
const reviewService = require('../services/review.service');
const validate = require('../middleware/validate');
const { updateBySeasonSchema } = require('../schemas/admin.schema');
const { authenticateToken, authorizeAdmin } = require('../middleware/auth');
const { generalApiLimiter } = require('../middleware/rateLimiter');
const JSend = require('../jsend');

// Protect all routes in this file. They are for admins only.
router.use(authenticateToken, authorizeAdmin, generalApiLimiter);

// POST /api/v1/admin/add-season - Adds all anime from a specific season to the DB
router.post('/add-season', validate({ body: updateBySeasonSchema.body }), async (req, res, next) => {
    try {
        const { year, season } = req.body;
        
        // Immediately respond to the admin to let them know the process has started
        res.status(202).json(JSend.success(null, `Process started to add anime from ${season} ${year}. This may take several minutes.`));
        
        // Run the long-running function in the background
        animeService.addAnimeBySeason(year, season);

    } catch (error) {
        next(error);
    }
});

// PATCH /api/v1/admin/update/anime/:mal_id - Update a single anime
router.patch('/update/anime/:mal_id', async (req, res, next) => {
    try {
        const { mal_id } = req.params;
        const result = await animeService.updateSingleAnime(mal_id);
        res.json(JSend.success(result, `Successfully updated anime: ${result.anime.title}`));
    } catch (error) {
        next(error);
    }
});

// PATCH /api/v1/admin/update/all - Update ALL anime in the database
router.patch('/update/all', async (req, res, next) => {
    try {
        res.status(202).json(JSend.success(null, 'Full database update process has been initiated. This will take a long time.'));
        animeService.updateAllAnime();
    } catch (error) {
        next(error);
    }
});


// DELETE /api/v1/admin/reviews/:review_id - [ADMIN] Delete any review
router.delete('/reviews/:review_id', async (req, res, next) => {
    try {
        const { review_id } = req.params;
        await reviewService.deleteReviewAsAdmin(review_id);
        res.json(JSend.success(null, 'Review deleted successfully by admin.'));
    } catch (error) {
        next(error);
    }
});



router.delete('/reviews/:review_id', async (req, res, next) => {
    try {
        const { review_id } = req.params;
        await reviewService.deleteReviewAsAdmin(review_id);
        res.json(JSend.success(null, 'Review deleted successfully by admin.'));
    } catch (error) {
        next(error);
    }
});

module.exports = router;
