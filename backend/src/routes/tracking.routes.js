const express = require('express');
const { rateLimit } = require('express-rate-limit');
const { trackBarcode } = require('../services/tracking.service');

const router = express.Router();

function positiveInteger(value, fallback) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    return fallback;
  }
  return parsed;
}

const trackLimiter = rateLimit({
  windowMs: positiveInteger(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  limit: positiveInteger(process.env.RATE_LIMIT_MAX, 30),
  standardHeaders: true,
  legacyHeaders: false,
  handler(req, res) {
    res.status(429).json({
      success: false,
      message: 'Too many tracking requests. Please wait and try again.',
    });
  },
});

function normalizeBarcode(value) {
  if (typeof value !== 'string') {
    return null;
  }

  const barcode = value.trim();
  if (!/^[A-Za-z0-9]{1,13}$/.test(barcode)) {
    return null;
  }

  return barcode;
}

router.post('/track', trackLimiter, async (req, res) => {
  const barcode = normalizeBarcode(req.body && req.body.barcode);

  if (!barcode) {
    return res.status(400).json({
      success: false,
      message: 'Barcode is required and must be 1 to 13 letters or digits.',
    });
  }

  try {
    const result = await trackBarcode(barcode);
    res.set('Cache-Control', 'no-store');
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error(
      JSON.stringify({
        level: 'error',
        kind: 'track_handler',
        name: error.name || 'Error',
      })
    );
    return res.status(500).json({
      success: false,
      message: 'Something went wrong. Please try again.',
    });
  }
});

module.exports = router;
