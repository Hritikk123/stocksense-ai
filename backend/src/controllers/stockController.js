const Stock = require("../models/Stock");
const AppError = require("../utils/AppError");

// Get all stocks with optional search
const getAllStocks = async (req, res) => {
  const { search } = req.query;

  const query = {};

  if (search) {
    query.symbol = {
      $regex: search,
      $options: "i"
    };
  }

  const stocks = await Stock.find(query);

  res.status(200).json({
    status: "success",
    results: stocks.length,
    data: {
      stocks
    }
  });
};

// Get stock by symbol
const getStockBySymbol = async (req, res, next) => {
  const stock = await Stock.findOne({
    symbol: req.params.symbol.toUpperCase()
  });

  if (!stock) {
    return next(new AppError("Stock not found", 404));
  }

  res.status(200).json({
    status: "success",
    data: {
      stock
    }
  });
};

const createStock = async (req, res) => {
  const stock = await Stock.create(req.body);

  res.status(201).json({
    status: "success",
    data: {
      stock
    }
  });
};

const updateStock = async (req, res, next) => {
  const stock = await Stock.findOneAndUpdate(
    { symbol: req.params.symbol.toUpperCase() },
    req.body,
    {
      new: true,
      runValidators: true
    }
  );

  if (!stock) {
    return next(new AppError("Stock not found", 404));
  }

  res.status(200).json({
    status: "success",
    data: {
      stock
    }
  });
};

const updateStockFields = async (req, res, next) => {
  const stock = await Stock.findOneAndUpdate(
    { symbol: req.params.symbol.toUpperCase() },
    req.body,
    {
      new: true,
      runValidators: true
    }
  );

  if (!stock) {
    return next(new AppError("Stock not found", 404));
  }

  res.status(200).json({
    status: "success",
    data: {
      stock
    }
  });
};

const deleteStock = async (req, res, next) => {
  const stock = await Stock.findOneAndDelete({
    symbol: req.params.symbol.toUpperCase()
  });

  if (!stock) {
    return next(new AppError("Stock not found", 404));
  }

  res.status(204).send();
};

module.exports = {
  getAllStocks,
  getStockBySymbol,
  createStock,
  updateStock,
  updateStockFields,
  deleteStock
};