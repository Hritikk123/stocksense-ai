
const Stock = require("../models/Stock");
const AppError = require("../utils/AppError");

// Get all stocks
const getAllStocks = async (search) => {
  const query = {};

  if (search) {
    query.symbol = {
      $regex: search,
      $options: "i"
    };
  }

  const stocks = await Stock.find(query);

  return stocks;
};

// Get stock by symbol
const getStockBySymbol = async (symbol) => {
  const stock = await Stock.findOne({
    symbol: symbol.toUpperCase()
  });

  if (!stock) {
    throw new AppError("Stock not found", 404);
  }

  return stock;
};

// Create a new stock
const createStock = async (stockData) => {
  const stock = await Stock.create(stockData);

  return stock;
};

// Replace/update a stock
const updateStock = async (symbol, stockData) => {
  const stock = await Stock.findOneAndUpdate(
    { symbol: symbol.toUpperCase() },
    stockData,
    {
      new: true,
      runValidators: true
    }
  );

  if (!stock) {
    throw new AppError("Stock not found", 404);
  }

  return stock;
};

// Update selected stock fields
const updateStockFields = async (symbol, updateData) => {
  const stock = await Stock.findOneAndUpdate(
    { symbol: symbol.toUpperCase() },
    updateData,
    {
      new: true,
      runValidators: true
    }
  );

  if (!stock) {
    throw new AppError("Stock not found", 404);
  }

  return stock;
};

// Delete a stock
const deleteStock = async (symbol) => {
  const stock = await Stock.findOneAndDelete({
    symbol: symbol.toUpperCase()
  });

  if (!stock) {
    throw new AppError("Stock not found", 404);
  }

  return stock;
};

module.exports = {
  getAllStocks,
  getStockBySymbol,
  createStock,
  updateStock,
  updateStockFields,
  deleteStock
};
