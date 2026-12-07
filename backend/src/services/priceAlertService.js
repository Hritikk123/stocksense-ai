
const PriceAlert = require("../models/PriceAlert");
const Stock = require("../models/Stock");
const AppError = require("../utils/AppError");

const getPriceAlerts = async (userId) => {
  return PriceAlert.find({ user: userId })
    .populate("stock", "symbol companyName price currency sector")
    .sort({ createdAt: -1 });
};

const createPriceAlert = async (userId, alertData) => {
  const { symbol, targetPrice, condition } = alertData;

  const normalizedSymbol = symbol.trim().toUpperCase();

  const stock = await Stock.findOne({
    symbol: normalizedSymbol,
  });

  if (!stock) {
    throw new AppError("Stock not found.", 404);
  }

  const alert = await PriceAlert.create({
    user: userId,
    stock: stock._id,
    targetPrice,
    condition,
  });

  return PriceAlert.findById(alert._id).populate(
    "stock",
    "symbol companyName price currency sector"
  );
};

const updatePriceAlert = async (
  userId,
  alertId,
  updateData
) => {
  const alert = await PriceAlert.findOne({
    _id: alertId,
    user: userId,
  });

  if (!alert) {
    throw new AppError("Price alert not found.", 404);
  }

  if (alert.status === "triggered") {
    throw new AppError(
      "A triggered alert cannot be updated.",
      400
    );
  }

  if (updateData.targetPrice !== undefined) {
    alert.targetPrice = updateData.targetPrice;
  }

  if (updateData.condition !== undefined) {
    alert.condition = updateData.condition;
  }

  await alert.save();

  return alert.populate(
    "stock",
    "symbol companyName price currency sector"
  );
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

// This function will be called by our future background
// monitoring process to evaluate active alerts.
const checkPriceAlerts = async () => {
  const activeAlerts = await PriceAlert.find({
    status: "active",
  }).populate("stock", "price");

  const triggeredAlerts = [];

  for (const alert of activeAlerts) {
    if (!alert.stock) {
      continue;
    }

    const currentPrice = alert.stock.price;

    const shouldTrigger =
      alert.condition === "above"
        ? currentPrice >= alert.targetPrice
        : currentPrice <= alert.targetPrice;

    if (shouldTrigger) {
      alert.status = "triggered";
      alert.triggeredAt = new Date();

      await alert.save();

      triggeredAlerts.push(alert);
    }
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
