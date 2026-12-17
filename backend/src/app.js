const path = require('path');
const express = require('express');
const morgan = require('morgan');
const helmet = require('helmet');
const compression = require('compression');

const app = express();

// init middlewares
app.use(morgan('dev'));
app.use(helmet());
app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// simple CORS (no extra dependency)
const ALLOWED_ORIGINS = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  const isLocalhost = origin && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  if (origin && (isLocalhost || ALLOWED_ORIGINS.includes(origin))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-client-id, x-rtoken-id');
  res.setHeader('Access-Control-Max-Age', '86400');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// init db
require('./dbs');

// init routes
app.get('/health', (req, res) => {
  return res.status(200).json({
    message: 'Shop API is running',
  });
});

app.use('/', require('./routes'));

// serve frontend static build if present (legacy fallback)
const frontendDir = path.resolve(__dirname, '../../frontend');
const frontendIndex = path.join(frontendDir, 'index.html');
app.use(express.static(frontendDir));
app.get('/', (req, res, next) => {
  if (require('fs').existsSync(frontendIndex)) return res.sendFile(frontendIndex);
  return res.status(200).json({ message: 'Shop API is running', frontend: 'Run Next.js frontend on port 3001' });
});

// handling error (basic placeholder for later steps)
app.use((req, res, next) => {
  if (req.method === 'GET' && !req.path.startsWith('/v1/')) {
    if (require('fs').existsSync(frontendIndex)) return res.sendFile(frontendIndex);
  }
  const error = new Error('Not Found');
  error.status = 404;
  next(error);
});

app.use((error, req, res, next) => {
  const statusCode = error.status || 500;
  return res.status(statusCode).json({
    status: 'error',
    code: statusCode,
    message: error.message || 'Internal Server Error',
  });
});

module.exports = app;
