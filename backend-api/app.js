require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const JSend = require('./jsend');
const authRoutes = require('./routes/auth');
const animeRoutes = require('./routes/animes');
const libraryRoutes = require('./routes/library');
const reviewRoutes = require('./routes/reviews');
const userRoutes = require('./routes/users');
const swaggerDocument = require('./docs/openapiSpec.json');
const adminRoutes = require('./routes/admin');

const app = express();

app.set('trust proxy', 1);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Swagger docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Root route
app.get('/', (req, res) => {
	res.json(JSend.success('Welcome to Animac API'));
});

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/animes', animeRoutes);
app.use('/api/v1/library', libraryRoutes);
app.use('/api/v1/reviews', reviewRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/admin', adminRoutes);
// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
	console.log(`🚀 Server running at http://localhost:${PORT}`);
	console.log(`📚 Swagger docs available at http://localhost:${PORT}/api-docs`);
});
