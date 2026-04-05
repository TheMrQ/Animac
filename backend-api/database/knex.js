const knex = require('knex');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const { DB_HOST, DB_PORT, DB_USER, DB_PASS, DB_NAME } = process.env;

const knexInstance = knex({
	client: 'pg',
	connection: {
		host: DB_HOST,
		port: Number(DB_PORT),
		user: DB_USER,
		password: DB_PASS,
		database: DB_NAME,
	},
	pool: { min: 0, max: 10 },
});

module.exports = knexInstance;
