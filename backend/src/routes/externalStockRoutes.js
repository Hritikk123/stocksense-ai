
const express = require("express");
const { param, query } = require("express-validator");

const catchAsync = require("../utils/catchAsync");
const validateRequest = require("../middleware/validateRequest");
const { protect } = require("../middleware/authMiddleware");
const externalApiLimiter = require("../middleware/externalApiLimiter");

const {
  searchStocks,
  getDailyStockData
} = require("../controllers/externalStockController");

const router = express.Router();

// Validate stock search keywords
const stockSearchValidator = [
  query("keywords")
    .isString()
    .withMessage("Search keywords must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Search keywords are required")
    .isLength({ min: 2, max: 50 })
    .withMessage("Search keywords must be between 2 and 50 characters")
];

// Validate stock symbol
const stockSymbolValidator = [
  param("symbol")
    .isString()
    .withMessage("Stock symbol must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Stock symbol is required")
    .isLength({ max: 15 })
    .withMessage("Stock symbol cannot exceed 15 characters")
    .matches(/^[A-Za-z0-9.-]+$/)
    .withMessage("Stock symbol contains invalid characters")
];

// All external stock routes require authentication
router.use(protect);

// Protect our provider quota
router.use(externalApiLimiter);

// Search stocks
router.get(
  "/search",
  stockSearchValidator,
  validateRequest,
  catchAsync(searchStocks)
);

// Get daily stock data
router.get(
  "/:symbol/daily",
  stockSymbolValidator,
  validateRequest,
  catchAsync(getDailyStockData)
);

module.exports = router;
