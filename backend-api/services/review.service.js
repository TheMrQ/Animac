const knex = require('../database/knex');
const ApiError = require('../api-error');

/**
 * Creates a new review for an anime by a specific user.
 */
async function createReview(userId, reviewData) {
    const { anime_id, rating, comment } = reviewData;

    const existingReview = await knex('reviews').where({ user_id: userId, anime_id }).first();
    if (existingReview) {
        throw new ApiError(409, 'You have already reviewed this anime.');
    }

    const [newReview] = await knex('reviews').insert({ user_id: userId, anime_id, rating, comment }).returning('*');
    return { review: newReview };
}

/**
 * Fetches all reviews for a given anime ID.
 */
async function getReviewsByAnimeId(animeId) {
    const reviews = await knex('reviews')
        .join('users', 'reviews.user_id', 'users.id')
        .where('reviews.anime_id', animeId)
        .select(
            'reviews.id',
            'reviews.rating',
            'reviews.comment',
            'reviews.created_at',
            'users.username',
            'users.avatar_url',
            'reviews.user_id'
        );
    return { reviews };
}

/**
 * Updates a user's own review.
 */
async function updateReview(userId, reviewId, updateData) {
    const review = await knex('reviews').where({ id: reviewId }).first();
    if (!review) {
        throw new ApiError(404, 'Review not found.');
    }
    if (review.user_id !== userId) {
        throw new ApiError(403, 'You are not authorized to update this review.');
    }
    const [updatedReview] = await knex('reviews').where({ id: reviewId }).update(updateData).returning('*');
    return { review: updatedReview };
}

/**
 * Deletes a user's own review.
 */
async function deleteReview(userId, reviewId) {
    const review = await knex('reviews').where({ id: reviewId }).first();
    if (!review) {
        throw new ApiError(404, 'Review not found.');
    }
    if (review.user_id !== userId) {
        throw new ApiError(403, 'You are not authorized to delete this review.');
    }
    await knex('reviews').where({ id: reviewId }).del();
    return;
}

/**
 * [ADMIN] Deletes any review by its ID.
 */
async function deleteReviewAsAdmin(reviewId) {
    const review = await knex('reviews').where({ id: reviewId }).first();
    if (!review) {
        throw new ApiError(404, 'Review not found.');
    }
    await knex('reviews').where({ id: reviewId }).del();
    return;
}

module.exports = {
    createReview,
    getReviewsByAnimeId,
    updateReview,
    deleteReview,
    deleteReviewAsAdmin, // <-- Add this to the exports
};
