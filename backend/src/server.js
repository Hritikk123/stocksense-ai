
const { PORT, NODE_ENV } = require("./config/env");
const app = require("./app");
const connectDB = require("./config/database");
const startPriceAlertScheduler = require("./jobs/priceAlertScheduler");

const startServer = async () => {
  try {
    await connectDB();

    // Start scheduled price-alert checks after MongoDB connects.
    startPriceAlertScheduler();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${NODE_ENV}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();
