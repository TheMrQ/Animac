const knex = require('../database/knex');
const ApiError = require('../api-error');

/**
 * Gets a user's public profile information.
 * @param {number} userId - The ID of the user to fetch.
 * @returns {Promise<object>} An object containing the user's profile data.
 */
async function getProfile(userId) {
	const user = await knex('users').where({ id: userId }).select('id', 'username', 'email', 'avatar_url', 'created_at', 'is_admin').first();

	if (!user) {
		throw new ApiError(404, 'User not found.');
	}

	return { user };
}

/**
 * Updates a user's profile information.
 * @param {number} userId - The ID of the user to update.
 * @param {object} updateData - The new data for the user's profile.
 * @returns {Promise<object>} The updated user profile object.
 */
async function updateProfile(userId, updateData) {
	// If the user is trying to update their email, check if it's already taken.
	if (updateData.email) {
		const existingUser = await knex('users')
			.where('email', updateData.email)
			.andWhereNot('id', userId) // Exclude the current user from the check
			.first();
		if (existingUser) {
			throw new ApiError(409, 'Email is already in use.');
		}
	}

	const [updatedUser] = await knex('users').where({ id: userId }).update(updateData).returning(['id', 'username', 'email', 'avatar_url', 'created_at', 'is_admin']);

	return { user: updatedUser };
}

module.exports = {
	getProfile,
	updateProfile,
};
