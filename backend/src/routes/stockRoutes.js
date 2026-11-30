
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

const {
  protect,
  restrictTo
} = require("../middleware/authMiddleware");

const router = express.Router();

// All stock routes require authentication
router.use(protect);

// GET: All authenticated users can view stocks
router.get(
  "/",
  searchStocksValidator,
  validateRequest,
  catchAsync(getAllStocks)
);

// GET: All authenticated users can view a stock
router.get(
  "/:symbol",
  stockSymbolValidator,
  validateRequest,
  catchAsync(getStockBySymbol)
);

// POST: Only admins can create stocks
router.post(
  "/",
  restrictTo("admin"),
  createStockValidator,
  validateRequest,
  catchAsync(createStock)
);

// PUT: Only admins can replace/update stocks
router.put(
  "/:symbol",
  restrictTo("admin"),
  stockSymbolValidator,
  updateStockValidator,
  validateRequest,
  catchAsync(updateStock)
);

// PATCH: Only admins can partially update stocks
router.patch(
  "/:symbol",
  restrictTo("admin"),
  stockSymbolValidator,
  patchStockValidator,
  validateRequest,
  catchAsync(updateStockFields)
);

// DELETE: Only admins can delete stocks
router.delete(
  "/:symbol",
  restrictTo("admin"),
  stockSymbolValidator,
  validateRequest,
  catchAsync(deleteStock)
);

module.exports = router;
