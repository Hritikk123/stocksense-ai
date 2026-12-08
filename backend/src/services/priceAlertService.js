
const PriceAlert = require("../models/PriceAlert");
const Stock = require("../models/Stock");
const Notification = require("../models/Notification");
const AppError = require("../utils/AppError");

const getPriceAlerts = async (userId) => {
  return PriceAlert.find({ user: userId })
    .populate("stock", "symbol companyName price currency sector")
    .sort({ createdAt: -1 });
};

const createPriceAlert = async (
  userId,
  { symbol, targetPrice, condition }
) => {
  const normalizedSymbol = symbol.trim().toUpperCase();

  const stock = await Stock.findOne({ symbol: normalizedSymbol });

  if (!stock) {
    throw new AppError("Stock not found.", 404);
  }

  const alert = await PriceAlert.create({
    user: userId,
    stock: stock._id,
    targetPrice,
    condition,
  });

  return alert.populate("stock", "symbol companyName price currency sector");
};

const updatePriceAlert = async (userId, alertId, updateData) => {
  const alert = await PriceAlert.findOne({
    _id: alertId,
    user: userId,
  });

  if (!alert) {
    throw new AppError("Price alert not found.", 404);
  }

  if (alert.status === "triggered") {
    throw new AppError("Triggered alerts cannot be updated.", 400);
  }

  if (updateData.targetPrice !== undefined) {
    alert.targetPrice = updateData.targetPrice;
  }

  if (updateData.condition !== undefined) {
    alert.condition = updateData.condition;
  }

  await alert.save();

  return alert.populate("stock", "symbol companyName price currency sector");
};

const deletePriceAlert = async (userId, alertId) => {
  const alert = await PriceAlert.findOneAndDelete({
    _id: alertId,
    user: userId,
  });

  if (!alert) {
    throw new AppError("Price alert not found.", 404);
  }

  return alert;
};

const checkPriceAlerts = async () => {
  const activeAlerts = await PriceAlert.find({ status: "active" })
    .populate("stock", "symbol companyName price currency");

  const triggeredAlerts = [];

  for (const alert of activeAlerts) {
    const stock = alert.stock;

    if (!stock || !Number.isFinite(Number(stock.price))) {
      continue;
    }

    const currentPrice = Number(stock.price);
    const targetPrice = Number(alert.targetPrice);

    const conditionMet =
      (alert.condition === "above" && currentPrice >= targetPrice) ||
      (alert.condition === "below" && currentPrice <= targetPrice);

    if (!conditionMet) {
      continue;
    }

    // Only one concurrent check can trigger this alert.
    const triggeredAlert = await PriceAlert.findOneAndUpdate(
      { _id: alert._id, status: "active" },
      {
        $set: {
          status: "triggered",
          triggeredAt: new Date(),
        },
      },
      { returnDocument: "after" }
    );

    if (!triggeredAlert) {
      continue;
    }

    // Create a persistent notification for the user.
    await Notification.updateOne(
      { relatedAlert: triggeredAlert._id },
      {
        $setOnInsert: {
          user: triggeredAlert.user,
          type: "price_alert",
          title: `${stock.symbol} price alert triggered`,
          message:
            `${stock.symbol} reached ${currentPrice} ` +
            `(${alert.condition} ₹${targetPrice}).`,
          relatedAlert: triggeredAlert._id,
          isRead: false,
        },
      },
      { upsert: true }
    );

    triggeredAlerts.push(triggeredAlert);
  }

  return triggeredAlerts;
};

module.exports = {
  getPriceAlerts,
  createPriceAlert,
  updatePriceAlert,
  deletePriceAlert,
  checkPriceAlerts,
};
