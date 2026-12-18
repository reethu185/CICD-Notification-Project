const path = require('path');
const express = require('express');
const apiRouter = require('./src/routes/api');
const pkg = require('./package.json');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Basic security hardening without unnecessary external dependencies
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});

app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, 'public')));

/**
 * GET /
 * Serves the frontend DevOps dashboard.
 */
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

/**
 * GET /health
 * Health check endpoint used by Jenkins deployment verification and monitoring.
 */
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    service: 'CI/CD Notification System',
    version: process.env.APP_VERSION || pkg.version,
    environment: process.env.DEPLOY_ENV || process.env.NODE_ENV || 'local',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString()
  });
});

/**
 * API routes
 */
app.use('/api', apiRouter);

/**
 * 404 handler for unknown API routes and unmatched paths
 */
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.originalUrl} does not exist.`,
    timestamp: new Date().toISOString()
  });
});

/**
 * Centralized error handler
 */
app.use((err, req, res, _next) => {
  const statusCode = err.status || 500;
  res.status(statusCode).json({
    error: statusCode === 500 ? 'Internal Server Error' : err.name || 'Error',
    message: err.message || 'An unexpected error occurred.',
    timestamp: new Date().toISOString()
  });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`CI/CD Notification System running at http://localhost:${PORT}`);
  });
}

module.exports = app;
