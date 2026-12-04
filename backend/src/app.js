const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config({
  path: path.join(__dirname, '../.env'),
  quiet: true,
});

const trackingRoutes = require('./routes/tracking.routes');
const { getUpstreamUrl } = require('./services/tracking.service');

function allowedOrigins() {
  return (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function createApp() {
  // Fail on startup if the upstream URL is missing or points somewhere else.
  getUpstreamUrl();

  const app = express();
  const origins = allowedOrigins();

  app.disable('x-powered-by');

  // Vercel sets VERCEL=1 and forwards the client IP. Trust that one proxy
  // so the rate limiter sees the visitor address instead of Vercel's.
  if (process.env.TRUST_PROXY === '1' || process.env.VERCEL === '1') {
    app.set('trust proxy', 1);
  }

  app.use(express.json({ limit: '16kb' }));

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || origins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      methods: ['GET', 'POST'],
      allowedHeaders: ['Content-Type'],
    })
  );

  app.get('/api/health', (req, res) => {
    res.json({
      success: true,
      status: 'ok',
    });
  });

  app.use('/api', trackingRoutes);

  app.use((req, res) => {
    res.status(404).json({
      success: false,
      message: 'Not found.',
    });
  });

  app.use((error, req, res, next) => {
    if (error.type === 'entity.parse.failed') {
      res.status(400).json({
        success: false,
        message: 'Request body must be valid JSON.',
      });
      return;
    }

    console.error(
      JSON.stringify({
        level: 'error',
        kind: 'unhandled',
        name: error.name || 'Error',
      })
    );

    res.status(500).json({
      success: false,
      message: 'Something went wrong. Please try again.',
    });
  });

  return app;
}

const app = createApp();

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => {
    console.log(`LankaTrack proxy listening on port ${port}`);
  });
}

module.exports = app;
