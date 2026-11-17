const express = require("express");

const router = express.Router();
const AppError = require("../utils/AppError");

const stocks = [
  {
    symbol: "RELIANCE",
    companyName: "Reliance Industries",
    price: 1450
  },
  {
    symbol: "TCS",
    companyName: "Tata Consultancy Services",
    price: 3200
  },
  {
    symbol: "INFY",
    companyName: "Infosys",
    price: 1500
  }
];

// Get all stocks
// Get all stocks with optional search
router.get("/", (req, res) => {
  const { search } = req.query;

  let filteredStocks = stocks;

  if (search) {
    filteredStocks = stocks.filter((stock) =>
      stock.symbol.includes(search.toUpperCase())
    );
  }

  res.status(200).json({
    status: "success",
    results: filteredStocks.length,
    data: filteredStocks
  });
});

// Get stock by symbol
router.get("/:symbol", (req, res) => {
  const stock = stocks.find(
    (item) => item.symbol === req.params.symbol.toUpperCase()
  );

  if (!stock) {
    return next(new AppError("Stock not found", 404));
  }

  res.status(200).json({
    status: "success",
    data: stock
  });
});

//middleware to 
// Add a new stock
router.post("/", (req, res) => {
  const { symbol, companyName, price } = req.body;

  // Basic validation
  if (!symbol || !companyName || price === undefined) {
    return res.status(400).json({
      status: "error",
      message: "Please provide symbol, companyName and price"
    });
  }

  const newStock = {
    symbol: symbol.toUpperCase(),
    companyName,
    price
  };

  stocks.push(newStock);

  res.status(201).json({
    status: "success",
    message: "Stock added successfully",
    data: newStock
  });
});

// Replace an existing stock PUT
router.put("/:symbol", (req, res) => {
  const stockIndex = stocks.findIndex(
    (item) => item.symbol === req.params.symbol.toUpperCase()
  );

  if (stockIndex === -1) {
    return res.status(404).json({
      status: "error",
      message: "Stock not found"
    });
  }

  const { companyName, price } = req.body;

  if (!companyName || price === undefined) {
    return res.status(400).json({
      status: "error",
      message: "Please provide companyName and price"
    });
  }

  stocks[stockIndex] = {
    symbol: req.params.symbol.toUpperCase(),
    companyName,
    price
  };

  res.status(200).json({
    status: "success",
    message: "Stock updated successfully",
    data: stocks[stockIndex]
  });
});

// Partially update an existing stock PATCH
router.patch("/:symbol", (req, res) => {
  const stock = stocks.find(
    (item) => item.symbol === req.params.symbol.toUpperCase()
  );

  if (!stock) {
    return res.status(404).json({
      status: "error",
      message: "Stock not found"
    });
  }

  const { companyName, price } = req.body;

  if (companyName === undefined && price === undefined) {
    return res.status(400).json({
      status: "error",
      message: "Please provide at least one field to update"
    });
  }

  if (companyName !== undefined) {
    stock.companyName = companyName;
  }

  if (price !== undefined) {
    stock.price = price;
  }

  res.status(200).json({
    status: "success",
    message: "Stock updated successfully",
    data: stock
  });
});

// Delete an existing stock DELETE
router.delete("/:symbol", (req, res) => {
  const stockIndex = stocks.findIndex(
    (item) => item.symbol === req.params.symbol.toUpperCase()
  );

  if (stockIndex === -1) {
    return res.status(404).json({
      status: "error",
      message: "Stock not found"
    });
  }

  const deletedStock = stocks.splice(stockIndex, 1);

  res.status(200).json({
    status: "success",
    message: "Stock deleted successfully",
    data: deletedStock[0]
  });
});

module.exports = router;