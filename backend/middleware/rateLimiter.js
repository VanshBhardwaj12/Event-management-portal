const rateLimit = require('express-rate-limit');

// Generous limit for normal API browsing (event listing, dashboards, etc.)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests. Please slow down and try again shortly.' },
});

// Tight limit on auth endpoints to slow down brute-force / credential stuffing.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { message: 'Too many attempts. Please try again in a few minutes.' },
});

// Stricter limit on write-heavy registration endpoint to prevent seat-grabbing abuse.
const registrationLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many registration attempts. Please wait a moment and try again.' },
});

// Limits image uploads specifically — generous enough for normal admin use,
// tight enough to prevent someone from filling up disk via the endpoint.
const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many uploads. Please wait a few minutes and try again.' },
});

module.exports = { apiLimiter, authLimiter, registrationLimiter, uploadLimiter };
