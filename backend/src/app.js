
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");

const { NODE_ENV, APP_NAME, CORS_ORIGIN } = require("./config/env");

const stockRoutes = require("./routes/stockRoutes");
const externalApiRoutes = require("./routes/externalApiRoutes");
const authRoutes = require("./routes/authRoutes");
const externalStockRoutes = require("./routes/externalStockRoutes");
const watchlistRoutes = require("./routes/watchlistRoutes");
const portfolioRoutes = require("./routes/portfolioRoutes");
const priceAlertRoutes = require("./routes/priceAlertRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

const logger = require("./middleware/logger");
const errorHandler = require("./middleware/errorHandler");
const AppError = require("./utils/AppError");
const mlRoutes = require("./routes/mlRoutes");

const app = express();

// 1. Request logging
app.use(logger);

// 2. Security HTTP headers
app.use(helmet());

// 3. Cross-Origin Resource Sharing configuration
const allowedOrigins = CORS_ORIGIN
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header, such as Thunder Client.
      if (!origin) {
        return callback(null, true);
      }

      // Only allow explicitly configured frontend origins.
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(null, false);
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// 4. Limit incoming JSON request size
app.use(express.json({ limit: "1mb" }));

// 5. API routes
app.use("/api/stocks", stockRoutes);
app.use("/api/external", externalApiRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/external-stocks", externalStockRoutes);
app.use("/api/watchlist", watchlistRoutes);
app.use("/api/portfolio", portfolioRoutes);
app.use("/api/price-alerts", priceAlertRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/ml", mlRoutes);

// 6. Root route
app.get("/", (req, res) => {
  res.send(`Welcome to ${APP_NAME} Backend!`);
});

// 7. Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "success",
    message: `${APP_NAME} backend is healthy`,
    environment: NODE_ENV,
  });
});

// 8. Handle unknown routes
app.use((req, res, next) => {
  next(new AppError(`Route ${req.originalUrl} not found`, 404));
});

// 9. Global error handler
app.use(errorHandler);

module.exports = app;
