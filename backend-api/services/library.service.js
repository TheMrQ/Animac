const knex = require('../database/knex');
const ApiError = require('../api-error');

async function addAnime(userId, libraryData) {
	if (!libraryData || !libraryData.anime_id) {
		throw new ApiError(400, 'anime_id is missing or invalid in the request body.');
	}

	const existingEntry = await knex('user_library')
		.where({
			user_id: userId,
			anime_id: libraryData.anime_id,
		})
		.first();

	if (existingEntry) {
		throw new ApiError(409, 'This anime is already in your library.');
	}

	const dataToInsert = {
		user_id: userId,
		anime_id: libraryData.anime_id,
		status: libraryData.status,
		personal_rating: libraryData.personalRating,
		is_favorite: libraryData.isFavorite,
	};

	Object.keys(dataToInsert).forEach((key) => dataToInsert[key] === undefined && delete dataToInsert[key]);

	const [newEntry] = await knex('user_library').insert(dataToInsert).returning('*');

	return { library_entry: newEntry };
}

async function getUserLibrary(userId) {
	const library = await knex('user_library')
		.join('animes', 'user_library.anime_id', 'animes.id')
		.where('user_library.user_id', userId)
		.select(
			'animes.*',
			'user_library.status',
			'user_library.personal_rating',
			'user_library.is_favorite',
			'user_library.created_at'
		);

	return { library };
}

async function updateEntry(userId, animeId, updateData) {
	const dataToUpdate = {
		status: updateData.status,
		personal_rating: updateData.personalRating,
		is_favorite: updateData.isFavorite,
	};

	Object.keys(dataToUpdate).forEach((key) => dataToUpdate[key] === undefined && delete dataToUpdate[key]);

	const [updatedEntry] = await knex('user_library')
		.where({ user_id: userId, anime_id: animeId })
		.update(dataToUpdate) 
		.returning('*');

	if (!updatedEntry) {
		throw new ApiError(404, 'Anime not found in your library.');
	}

	return { library_entry: updatedEntry };
}

async function removeAnime(userId, animeId) {
	const deletedCount = await knex('user_library').where({ user_id: userId, anime_id: animeId }).del();

	if (deletedCount === 0) {
		throw new ApiError(404, 'Anime not found in your library.');
	}

	return;
}

/**
 * NEW: Calculates and returns statistics for a user's library.
 * Counts totals for each status and favorites.
 * @param {number} userId - The ID of the user.
 * @returns {Promise<object>} An object containing library statistics.
 */
async function getLibraryStats(userId) {
    const statsQuery = knex('user_library')
        .where({ user_id: userId })
        .select(
            knex.raw(`count(*) as total_entries`),
            knex.raw(`count(case when is_favorite = true then 1 end) as favorites`),
            knex.raw(`count(case when status = 'watching' then 1 end) as watching`),
            knex.raw(`count(case when status = 'completed' then 1 end) as completed`),
            knex.raw(`count(case when status = 'planned' then 1 end) as planned`),
            knex.raw(`count(case when status = 'on_hold' then 1 end) as on_hold`),
            knex.raw(`count(case when status = 'dropped' then 1 end) as dropped`)
        )
        .first(); 

    const stats = await statsQuery;
    
    // Convert counts from string to number
    for (const key in stats) {
        stats[key] = parseInt(stats[key], 10);
    }

    return { stats };
}

module.exports = {
	addAnime,
	getUserLibrary,
	updateEntry,
	removeAnime,
	getLibraryStats
};
