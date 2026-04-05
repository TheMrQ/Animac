// middleware/auth.js
const jwt = require('jsonwebtoken');
const SECRET = process.env.SECRET;

function authenticateToken(req, res, next) {
	const authHeader = req.headers['authorization'];
	const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

	if (!token) {
		return res.status(401).json({ status: 'error', message: 'Missing token' });
	}

	jwt.verify(token, SECRET, (err, user) => {
		if (err) {
			return res.status(403).json({ status: 'error', message: 'Invalid token' });
		}
		req.user = user; // attach decoded user info to request
		next();
	});
}

function authorizeAdmin(req, res, next) {
	if (!req.user || !req.user.is_admin) {
		return res.status(403).json({ status: 'error', message: 'Admins only' });
	}
	next();
}

module.exports = {
	authenticateToken,
	authorizeAdmin,
};
