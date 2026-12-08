
const cron = require("node-cron");

const { checkPriceAlerts } = require("../services/priceAlertService");

let isCheckingAlerts = false;

const startPriceAlertScheduler = () => {
  console.log("Price alert scheduler started.");

  // Execute every five minutes.
  cron.schedule("*/5 * * * *", async () => {
    if (isCheckingAlerts) {
      console.log("Previous price alert check is still running. Skipping.");
      return;
    }

    isCheckingAlerts = true;

    try {
      const triggeredAlerts = await checkPriceAlerts();

      console.log(
        `Price alert check completed. ${triggeredAlerts.length} alert(s) triggered.`
      );
    } catch (error) {
      console.error("Price alert scheduler failed:", error.message);
    } finally {
      isCheckingAlerts = false;
    }
  });
};

module.exports = startPriceAlertScheduler;
