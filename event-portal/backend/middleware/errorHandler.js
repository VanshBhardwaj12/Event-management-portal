const logger = require('../utils/logger');
const multer = require('multer');

const notFound = (req, res, next) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
};

const errorHandler = (err, req, res, next) => {
  logger.error(err.message, { stack: err.stack, path: req.originalUrl, method: req.method });

  const statusCode = err.statusCode || (res.statusCode !== 200 ? res.statusCode : 500);

  if (err.code === 11000) {
    return res.status(409).json({ message: 'Duplicate entry — this record already exists' });
  }
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages.join(', ') });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ message: `Invalid ${err.path}: ${err.value}` });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Request payload too large' });
  }
  if (err instanceof multer.MulterError) {
    const map = {
      LIMIT_FILE_SIZE: 'Image must be smaller than 5MB',
      LIMIT_UNEXPECTED_FILE: 'Unexpected file field',
    };
    return res.status(400).json({ message: map[err.code] || err.message });
  }

  res.status(statusCode).json({
    message: process.env.NODE_ENV === 'production' && statusCode === 500 ? 'Server error' : err.message || 'Server error',
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
  });
};

module.exports = { notFound, errorHandler };
