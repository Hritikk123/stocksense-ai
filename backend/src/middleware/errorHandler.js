const errorHandler = (err, req, res, next) => {
  console.error(err);

  // If response has already started, delegate to Express
  if (res.headersSent) {
    return next(err);
  }

  const statusCode = err.statusCode || 500;

  const message =
    statusCode === 500
      ? "Internal Server Error"
      : err.message;

  res.status(statusCode).json({
    status: "error",
    message
  });
};

module.exports = errorHandler;