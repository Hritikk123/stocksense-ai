
const { rateLimit } = require("express-rate-limit");

const externalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    status: "error",
    message: "Too many external API requests. Please try again later."
  }
});

module.exports = externalApiLimiter;
