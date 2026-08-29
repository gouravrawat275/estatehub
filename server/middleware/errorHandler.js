const notFound = (req, res) => {
  res.status(404).json({ success: false, message: `Route not found - ${req.originalUrl}`, error: {} });
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode && err.statusCode !== 200 ? err.statusCode : res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message || 'Something went wrong';

  if (err.name === 'CastError') {
    statusCode = 404;
    message = 'Resource not found';
  }

  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || { value: 1 })[0];
    message = `Duplicate value for field: ${field}`;
  }

  if (err.name === 'ValidationError') {
    statusCode = 422;
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join(', ');
  }

  if (err.name === 'MulterError') {
    statusCode = 422;
    message = err.message;
  }

  if (process.env.NODE_ENV !== 'test') {
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    // Stack traces are never sent in production responses
    error: process.env.NODE_ENV === 'production' ? {} : { stack: err.stack },
  });
};

module.exports = { notFound, errorHandler };
