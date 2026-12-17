const multer = require('multer');

function errorHandler(error, _req, res, _next) {
  if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'Resume must be 5 MB or smaller.' });
  }

  const status = Number.isInteger(error.statusCode) ? error.statusCode : 500;
  if (status >= 500) {
    console.error(error);
  }
  return res.status(status).json({
    error: status >= 500 ? 'An unexpected server error occurred.' : error.message,
  });
}

module.exports = errorHandler;
