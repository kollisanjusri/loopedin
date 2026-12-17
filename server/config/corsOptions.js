// server/config/corsOptions.js

const DEFAULT_ALLOWED_ORIGINS = ['http://localhost:5173', 'http://127.0.0.1:5173'];

const normalizeOrigin = (origin) => origin.trim().replace(/\/+$/, '');

const parseAllowedOrigins = () => {
  const configured = process.env.CORS_ALLOWED_ORIGINS || process.env.CORS_ORIGIN;
  if (!configured || !configured.trim()) {
    return DEFAULT_ALLOWED_ORIGINS;
  }

  const parsed = configured
    .split(',')
    .map(normalizeOrigin)
    .filter(Boolean);

  return parsed.length > 0 ? parsed : DEFAULT_ALLOWED_ORIGINS;
};

const createCorsOptions = () => {
  const allowedOrigins = parseAllowedOrigins();

  return {
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(normalizeOrigin(origin))) {
        return callback(null, true);
      }

      const error = new Error('Not allowed by CORS');
      error.status = 403;
      return callback(error);
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  };
};

module.exports = {
  parseAllowedOrigins,
  createCorsOptions,
};
