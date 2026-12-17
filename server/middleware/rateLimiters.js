// server/middleware/rateLimiters.js

const { rateLimit } = require('express-rate-limit');

const parsePositiveInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const createLimiter = ({ windowMs, limit, message }) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    statusCode: 429,
    message: { message },
  });

const createRateLimiters = (env = process.env) => ({
  authLimiter: createLimiter({
    windowMs: parsePositiveInt(env.RATE_LIMIT_AUTH_WINDOW_MS, 15 * 60 * 1000),
    limit: parsePositiveInt(env.RATE_LIMIT_AUTH_MAX, 15),
    message: 'Too many authentication attempts, please try again later.',
  }),
  chatLimiter: createLimiter({
    windowMs: parsePositiveInt(env.RATE_LIMIT_CHAT_WINDOW_MS, 60 * 1000),
    limit: parsePositiveInt(env.RATE_LIMIT_CHAT_MAX, 10),
    message: 'Too many AI chat requests, please try again shortly.',
  }),
  learnLimiter: createLimiter({
    windowMs: parsePositiveInt(env.RATE_LIMIT_LEARN_WINDOW_MS, 60 * 1000),
    limit: parsePositiveInt(env.RATE_LIMIT_LEARN_MAX, 10),
    message: 'Too many learning generation requests, please try again shortly.',
  }),
  newsLimiter: createLimiter({
    windowMs: parsePositiveInt(env.RATE_LIMIT_NEWS_WINDOW_MS, 15 * 60 * 1000),
    limit: parsePositiveInt(env.RATE_LIMIT_NEWS_MAX, 30),
    message: 'Too many news requests, please try again later.',
  }),
});

const defaultLimiters = createRateLimiters();

module.exports = {
  createLimiter,
  createRateLimiters,
  ...defaultLimiters,
};
