
const express = require("express");
const catchAsync = require("../utils/catchAsync");

const {
  getAllStocks,
  getStockBySymbol,
  createStock,
  updateStock,
  updateStockFields,
  deleteStock
} = require("../controllers/stockController");

const validateRequest = require("../middleware/validateRequest");

const {
  createStockValidator,
  stockSymbolValidator,
  updateStockValidator,
  patchStockValidator,
  searchStocksValidator
} = require("../validators/stockValidators");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All stock routes require authentication
router.use(protect);

// GET all stocks with optional search
router.get(
  "/",
  searchStocksValidator,
  validateRequest,
  catchAsync(getAllStocks)
);

// GET stock by symbol
router.get(
  "/:symbol",
  stockSymbolValidator,
  validateRequest,
  catchAsync(getStockBySymbol)
);

// CREATE stock
router.post(
  "/",
  createStockValidator,
  validateRequest,
  catchAsync(createStock)
);

// PUT - Update entire stock
router.put(
  "/:symbol",
  stockSymbolValidator,
  updateStockValidator,
  validateRequest,
  catchAsync(updateStock)
);

// PATCH - Update selected stock fields
router.patch(
  "/:symbol",
  stockSymbolValidator,
  patchStockValidator,
  validateRequest,
  catchAsync(updateStockFields)
);

// DELETE stock
router.delete(
  "/:symbol",
  stockSymbolValidator,
  validateRequest,
  catchAsync(deleteStock)
);

module.exports = router;
