const knex = require('../database/knex');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const ApiError = require('../api-error');
const JSend = require('../jsend');

const SECRET = process.env.SECRET;

async function register(userData) {
	const { username, email, password, avatar_url } = userData;

	// Check for existing user
	const existingUser = await knex('users').where('username', username).orWhere('email', email).first();
	if (existingUser) {
		const conflictField = existingUser.username === username ? 'Username' : 'Email';
		throw new ApiError(409, `${conflictField} already exists`);
	}

	// Hash password and insert user
	const password_hash = await bcrypt.hash(password, 10);
	const [newUser] = await knex('users').insert({ username, email, password_hash, avatar_url }).returning(['id', 'username', 'email', 'avatar_url', 'created_at']);

	return { user: newUser };
}

async function login(credentials) {
	const { username, password } = credentials;

	// Find user by username
	const user = await knex('users').where({ username }).first();
	if (!user) {
		throw new ApiError(401, 'Invalid username or password');
	}

	// Compare password
	const isValidPassword = await bcrypt.compare(password, user.password_hash);
	if (!isValidPassword) {
		throw new ApiError(401, 'Invalid username or password');
	}

	// Sign JWT
	const payload = { id: user.id, username: user.username, is_admin: user.is_admin };
	const token = jwt.sign(payload, SECRET, { expiresIn: '2h' });

	return { token, user: payload };
}

module.exports = {
	register,
	login,
};
