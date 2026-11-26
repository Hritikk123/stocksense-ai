
const stockService = require("../services/stockService");

// Get all stocks
const getAllStocks = async (req, res) => {
  const stocks = await stockService.getAllStocks(
    req.query.search
  );

  res.status(200).json({
    status: "success",
    results: stocks.length,
    data: {
      stocks
    }
  });
};

// Get stock by symbol
const getStockBySymbol = async (req, res) => {
  const stock = await stockService.getStockBySymbol(
    req.params.symbol
  );

  res.status(200).json({
    status: "success",
    data: {
      stock
    }
  });
};

// Create stock
const createStock = async (req, res) => {
  const stock = await stockService.createStock(req.body);

  res.status(201).json({
    status: "success",
    data: {
      stock
    }
  });
};

// Update entire stock
const updateStock = async (req, res) => {
  const stock = await stockService.updateStock(
    req.params.symbol,
    req.body
  );

  res.status(200).json({
    status: "success",
    data: {
      stock
    }
  });
};

// Update selected fields
const updateStockFields = async (req, res) => {
  const stock = await stockService.updateStockFields(
    req.params.symbol,
    req.body
  );

  res.status(200).json({
    status: "success",
    data: {
      stock
    }
  });
};

// Delete stock
const deleteStock = async (req, res) => {
  await stockService.deleteStock(req.params.symbol);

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
