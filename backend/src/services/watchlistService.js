const Watchlist = require("../models/Watchlist");
const Stock = require("../models/Stock");
const AppError = require("../utils/AppError");

const getWatchlist = async (userId) => {
  const watchlist = await Watchlist.find({ user: userId })
    .populate("stock");

  return watchlist;
};

const addToWatchlist = async (userId, symbol) => {
  const stock = await Stock.findOne({
    symbol: symbol.toUpperCase()
  });

  if (!stock) {
    throw new AppError("Stock not found", 404);
  }

  try {
    const watchlistItem = await Watchlist.create({
      user: userId,
      stock: stock._id
    });

    return await watchlistItem.populate("stock");
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError(
        "This stock is already in your watchlist",
        409
      );
    }

    throw error;
  }
};

const removeFromWatchlist = async (userId, symbol) => {
  const stock = await Stock.findOne({
    symbol: symbol.toUpperCase()
  });

  if (!stock) {
    throw new AppError("Stock not found", 404);
  }

  const watchlistItem = await Watchlist.findOneAndDelete({
    user: userId,
    stock: stock._id
  });

  if (!watchlistItem) {
    throw new AppError(
      "Stock not found in your watchlist",
      404
    );
  }

  return watchlistItem;
};

module.exports = {
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist
};