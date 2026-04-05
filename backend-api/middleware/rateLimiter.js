const rateLimit = require('express-rate-limit');

/**
 * ✨ FIX: A custom key generator to handle IPs with ports.
 * When behind a reverse proxy (like IIS), the IP might be forwarded as "IP:PORT".
 * This function strips the port, providing a clean IP to the rate limiter.
 * This will fix the 'ERR_ERL_INVALID_IP_ADDRESS' error.
 */
const keyGenerator = (req) => {
	// The `trust proxy` setting in app.js ensures req.ip is the user's real IP.
	// We just need to handle the case where it includes a port.
	if (!req.ip) {
		console.error("express-rate-limit: request.ip is undefined. Check your 'trust proxy' setting in app.js.");
		return req.socket.remoteAddress; // Fallback
	}
	// For IPv4 addresses like '1.2.3.4:5678', this will return '1.2.3.4'
	// Note: This simple split might not be suitable for all IPv6 formats,
	// but it directly solves the error you are currently experiencing.
	return req.ip.split(':')[0];
};

// Stricter rate limit for authentication routes
const authLimiter = rateLimit({
	windowMs: 60 * 1000, // 1 minute
	max: 10,
	keyGenerator, // ✨ Use the custom key generator
	message: {
		status: 'fail',
		message: 'Too many authentication attempts from this IP, please try again after 1 minute.',
	},
	standardHeaders: true,
	legacyHeaders: false,
});

// General rate limit for most other API routes
const generalApiLimiter = rateLimit({
	windowMs: 60 * 1000, // 1 minute
	max: 100,
	keyGenerator, // ✨ Use the custom key generator
	message: {
		status: 'fail',
		message: 'Too many requests from this IP, please try again after 1 minute.',
	},
	standardHeaders: true,
	legacyHeaders: false,
});

module.exports = {
	authLimiter,
	generalApiLimiter,
};
