
const rateLimit = require("express-rate-limit");

const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    status: "error",
    message: "Too many authentication attempts. Please try again after 15 minutes.",
  },
});

module.exports = authRateLimiter;
