/**
 * Handles requests to undefined routes with a standard 404 JSON response.
 */
function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: `Route not found: ${req.method} ${req.originalUrl}`
  });
}

/**
 * Centralized error-handling middleware.
 * Catches malformed JSON payloads and unexpected server errors.
 */
function errorHandler(err, req, res, next) {
  // Handle invalid JSON syntax thrown by express.json()
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      success: false,
      error: "Invalid JSON payload",
      details: [err.message]
    });
  }

  const statusCode = err.statusCode || 500;
  console.error(`[ERROR] ${req.method} ${req.originalUrl}:`, err);

  res.status(statusCode).json({
    success: false,
    error: statusCode === 500 ? "Internal Server Error" : err.message
  });
}

module.exports = {
  notFoundHandler,
  errorHandler
};
