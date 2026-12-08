
const express = require("express");

const { NODE_ENV, APP_NAME } = require("./config/env");

const stockRoutes = require("./routes/stockRoutes");
const externalApiRoutes = require("./routes/externalApiRoutes");
const authRoutes = require("./routes/authRoutes");
const externalStockRoutes = require("./routes/externalStockRoutes");
const watchlistRoutes = require("./routes/watchlistRoutes");
const portfolioRoutes = require("./routes/portfolioRoutes");

const logger = require("./middleware/logger");
const errorHandler = require("./middleware/errorHandler");
const AppError = require("./utils/AppError");

const priceAlertRoutes = require("./routes/priceAlertRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

const app = express();

// Global middleware
app.use(logger);
app.use(express.json());

// API routes
app.use("/api/stocks", stockRoutes);
app.use("/api/external", externalApiRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/external-stocks", externalStockRoutes);
app.use("/api/watchlist", watchlistRoutes);
app.use("/api/portfolio", portfolioRoutes);
app.use("/api/price-alerts", priceAlertRoutes);
app.use("/api/notifications", notificationRoutes);

// Root route
app.get("/", (req, res) => {
  res.send(`Welcome to ${APP_NAME} Backend!`);
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "success",
    message: `${APP_NAME} backend is healthy`,
    environment: NODE_ENV
  });
});

// Handle unknown routes
app.use((req, res, next) => {
  next(
    new AppError(`Route ${req.originalUrl} not found`, 404)
  );
});

// Global error handler
app.use(errorHandler);

module.exports = app;
