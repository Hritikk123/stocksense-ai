
const { PORT, NODE_ENV, APP_NAME } = require("./config/env");
const express = require("express");  //import express
const stockRoutes = require("./routes/stockRoutes");
const logger = require("./middleware/logger");  //import logger middleware
const errorHandler = require("./middleware/errorHandler");
const AppError = require("./utils/AppError");
const externalApiRoutes = require("./routes/externalApiRoutes");
const connectDB = require("./config/database");
const authRoutes = require("./routes/authRoutes");
const externalStockRoutes = require("./routes/externalStockRoutes");

const app = express();     // Create an Express application

//const PORT = 3000;    //Define the port

// Basic API route
// app.get("/", (req, res) => {               //Create an API route
//   res.send("Welcome to StockSense AI Backend successfully!");
// });

app.use(logger);  // Use the logger middleware for all routes
app.use(express.json()); //parses json request bodies

app.use("/api/stocks", stockRoutes);
app.use("/api/external", externalApiRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/external-stocks", externalStockRoutes);

app.get("/", (req, res) => {
  res.send(`Welcome to ${APP_NAME} Backend!`);
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "success",
    message: `${APP_NAME} backend is healthy`,
    environment: NODE_ENV
  });
});

// Handle unknown routes
//The unknown-route handler must come after the valid routes, 
// otherwise it could intercept requests before they reach the correct handler.
app.use((req, res, next) => {
  next(
    new AppError(`Route ${req.originalUrl} not found`, 404)
  );
});

// Error-handling middleware must come after routes
app.use(errorHandler);

// Start server
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${NODE_ENV}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
  }
};

startServer();
