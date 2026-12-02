require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorHandler');

connectDB();
const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());
if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'));

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'AI TravelMate', time: new Date().toISOString(), ai: process.env.OPENAI_API_KEY ? 'openai' : 'fallback' }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/trips', require('./routes/trips'));
app.use('/api/itineraries', require('./routes/itineraries'));
app.use('/api/destinations', require('./routes/destinations'));
app.use('/api/hotels', require('./routes/hotels'));
app.use('/api/flights', require('./routes/flights'));
app.use('/api/expenses', require('./routes/expenses'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/weather', require('./routes/weather'));
app.use('/api/ai', require('./routes/ai'));

app.use(notFound);
app.use(errorHandler);
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`AI TravelMate server on http://localhost:${PORT}`));
module.exports = app;
