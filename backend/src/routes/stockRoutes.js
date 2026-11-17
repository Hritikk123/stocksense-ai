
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
router.get("/:symbol", (req, res, next) => {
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
router.post("/", (req, res, next) => {
  const { symbol, companyName, price } = req.body;

  // Basic validation
  if (
    !symbol ||
    typeof symbol !== "string" ||
    !companyName ||
    typeof companyName !== "string" ||
    typeof price !== "number" ||
    !Number.isFinite(price) ||
    price <= 0
  ) {
    return next(
      new AppError("Please provide valid stock details", 400)
    );
  }

  const normalizedSymbol = symbol.toUpperCase();

  const existingStock = stocks.find(
    (stock) => stock.symbol === normalizedSymbol
  );

  if (existingStock) {
    return next(new AppError("Stock already exists", 409));
  }

  const newStock = {
    symbol: normalizedSymbol,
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
router.put("/:symbol", (req, res, next) => {
  const stockIndex = stocks.findIndex(
    (item) => item.symbol === req.params.symbol.toUpperCase()
  );

  if (stockIndex === -1) {
    return next(new AppError("Stock not found", 404));
  }

  const { companyName, price } = req.body;

  if (
    !companyName ||
    typeof companyName !== "string" ||
    typeof price !== "number" ||
    !Number.isFinite(price) ||
    price <= 0
  ) {
    return next(
      new AppError("Please provide valid companyName and price", 400)
    );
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
router.patch("/:symbol", (req, res, next) => {
  const stock = stocks.find(
    (item) => item.symbol === req.params.symbol.toUpperCase()
  );

  if (!stock) {
    return next(new AppError("Stock not found", 404));
  }

  const { companyName, price } = req.body;

  if (companyName === undefined && price === undefined) {
    return next(
      new AppError("Please provide at least one field to update", 400)
    );
  }

  if (
    companyName !== undefined &&
    (typeof companyName !== "string" || !companyName.trim())
  ) {
    return next(new AppError("Please provide a valid companyName", 400));
  }

  if (
    price !== undefined &&
    (typeof price !== "number" || !Number.isFinite(price) || price <= 0)
  ) {
    return next(new AppError("Price must be a positive number", 400));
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
router.delete("/:symbol", (req, res, next) => {
  const stockIndex = stocks.findIndex(
    (item) => item.symbol === req.params.symbol.toUpperCase()
  );

  if (stockIndex === -1) {
    return next(new AppError("Stock not found", 404));
  }

  const deletedStock = stocks.splice(stockIndex, 1);

  res.status(200).json({
    status: "success",
    message: "Stock deleted successfully",
    data: deletedStock[0]
  });
});

module.exports = router;
