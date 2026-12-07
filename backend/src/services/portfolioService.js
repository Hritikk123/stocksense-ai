const PortfolioHolding = require("../models/PortfolioHolding");
const Stock = require("../models/Stock");
const AppError = require("../utils/AppError");

const getPortfolio = async (userId) => {
  const holdings = await PortfolioHolding.find({
    user: userId
  }).populate("stock");

  const portfolio = holdings.map((holding) => {
    const currentPrice = holding.stock.price;
    const investedValue =
      holding.quantity * holding.averageBuyPrice;
    const currentValue =
      holding.quantity * currentPrice;
    const profitLoss = currentValue - investedValue;

    const returnPercentage =
      investedValue > 0
        ? (profitLoss / investedValue) * 100
        : 0;

    return {
      _id: holding._id,
      stock: holding.stock,
      quantity: holding.quantity,
      averageBuyPrice: holding.averageBuyPrice,
      currentPrice,
      investedValue,
      currentValue,
      profitLoss,
      returnPercentage,
      createdAt: holding.createdAt,
      updatedAt: holding.updatedAt
    };
  });

  const summary = portfolio.reduce(
    (totals, holding) => {
      totals.totalInvestment += holding.investedValue;
      totals.currentValue += holding.currentValue;
      totals.totalProfitLoss += holding.profitLoss;

      return totals;
    },
    {
      totalInvestment: 0,
      currentValue: 0,
      totalProfitLoss: 0
    }
  );

  summary.totalReturnPercentage =
    summary.totalInvestment > 0
      ? (summary.totalProfitLoss / summary.totalInvestment) * 100
      : 0;

  return {
    holdings: portfolio,
    summary
  };
};

const addHolding = async (userId, holdingData) => {
  const stock = await Stock.findOne({
    symbol: holdingData.symbol.toUpperCase()
  });

  if (!stock) {
    throw new AppError("Stock not found", 404);
  }

  try {
    const holding = await PortfolioHolding.create({
      user: userId,
      stock: stock._id,
      quantity: holdingData.quantity,
      averageBuyPrice: holdingData.averageBuyPrice
    });

    return await holding.populate("stock");
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError(
        "You already have a holding for this stock. Update the existing holding instead.",
        409
      );
    }

    throw error;
  }
};

const updateHolding = async (userId, symbol, updateData) => {
  const stock = await Stock.findOne({
    symbol: symbol.toUpperCase()
  });

  if (!stock) {
    throw new AppError("Stock not found", 404);
  }

  const holding = await PortfolioHolding.findOneAndUpdate(
    {
      user: userId,
      stock: stock._id
    },
    updateData,
    {
      new: true,
      runValidators: true
    }
  ).populate("stock");

  if (!holding) {
    throw new AppError(
      "Holding not found in your portfolio",
      404
    );
  }

  return holding;
};

const removeHolding = async (userId, symbol) => {
  const stock = await Stock.findOne({
    symbol: symbol.toUpperCase()
  });

  if (!stock) {
    throw new AppError("Stock not found", 404);
  }

  const holding = await PortfolioHolding.findOneAndDelete({
    user: userId,
    stock: stock._id
  });

  if (!holding) {
    throw new AppError(
      "Holding not found in your portfolio",
      404
    );
  }

  return holding;
};

module.exports = {
  getPortfolio,
  addHolding,
  updateHolding,
  removeHolding
};