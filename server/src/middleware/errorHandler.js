/**
 * Handles requests to unknown routes with a structured 404 JSON response.
 */
export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

/**
 * Centralized Express error handler mapping common Mongoose and HTTP errors
 * to predictable, client-safe JSON payloads.
 */
export function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  let status = err.status || 500;
  let message = err.message || 'Internal server error';
  let details = err.details || undefined;

  if (err.name === 'ValidationError') {
    status = 400;
    message = 'Validation failed';
    details = Object.entries(err.errors).reduce((acc, [field, fieldErr]) => {
      acc[field] = fieldErr.message;
      return acc;
    }, {});
  } else if (err.name === 'CastError') {
    status = 400;
    message = `Invalid value for ${err.path}`;
  } else if (err.code === 11000) {
    status = 409;
    const duplicateKey = Object.keys(err.keyPattern || {})[0] || 'field';
    message = `Duplicate value for ${duplicateKey}`;
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Malformed JSON in request body';
  }

  if (status >= 500 && process.env.NODE_ENV !== 'test') {
    console.error('[API Error]', err);
  }

  res.status(status).json({
    success: false,
    message,
    ...(details ? { details } : {}),
  });
}

