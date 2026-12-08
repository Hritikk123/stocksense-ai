
const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const statusCode = err.statusCode || err.status || 500;

  const message =
    statusCode >= 500
      ? "Internal Server Error"
      : err.message || "Something went wrong.";

  // Keep detailed error information on the server.
  if (statusCode >= 500) {
    console.error("Server Error:", err);
  } else if (process.env.NODE_ENV === "development") {
    console.error("Request Error:", err.message);
  }

  res.status(statusCode).json({
    status: "error",
    message,
  });
};

module.exports = errorHandler;
