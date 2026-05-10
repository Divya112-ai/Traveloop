const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Initialize DB connection (will log success or exit on failure)
require('./config/db');

const app = express();

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/auth',       require('./routes/auth.routes'));
app.use('/api/trips',      require('./routes/trip.routes'));
app.use('/api/stops',      require('./routes/stop.routes'));
app.use('/api/cities',     require('./routes/city.routes'));
app.use('/api/activities', require('./routes/activity.routes'));
app.use('/api/catalog',    require('./routes/catalog.routes'));
app.use('/api/budget',     require('./routes/budget.routes'));
app.use('/api/checklist',  require('./routes/checklist.routes'));
app.use('/api/notes',      require('./routes/note.routes'));
app.use('/api/share',      require('./routes/share.routes'));
app.use('/api/users',      require('./routes/user.routes'));
app.use('/api/admin',      require('./routes/admin.routes'));

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Traveloop API running on http://localhost:${PORT}`);
});

module.exports = app;
