const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoose = require('mongoose');

const { connectDB } = require('./config/db');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const projectRoutes = require('./routes/projectRoutes');
const taskRoutes = require('./routes/taskRoutes');
const publicRoutes = require('./routes/publicRoutes');

const app = express();

// Hosting platforms put a proxy in front of the app. Trusting that one hop lets
// the rate limiter see the visitor's address instead of the proxy's.
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);

// Only these websites may call the API from a browser (comma-separated list).
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://localhost:3000')
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(helmet());
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// server.js connects before it starts listening. On serverless hosting only this
// file is loaded, so the first request opens the connection instead.
app.use(async (req, res, next) => {
  if (mongoose.connection.readyState === 1) return next();
  try {
    await connectDB();
    return next();
  } catch (err) {
    console.error('[db] connection failed:', err.message);
    // The health check reports the problem itself.
    if (req.path === '/api/health') return next();
    return next(Object.assign(new Error('Database unavailable'), { statusCode: 503 }));
  }
});

app.get('/api/health', (req, res) => {
  // 1 === connected, per mongoose.ConnectionStates
  const dbConnected = mongoose.connection.readyState === 1;

  res.status(dbConnected ? 200 : 503).json({
    success: dbConnected,
    data: {
      status: dbConnected ? 'ok' : 'degraded',
      database: dbConnected ? 'connected' : 'disconnected',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/public', publicRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
