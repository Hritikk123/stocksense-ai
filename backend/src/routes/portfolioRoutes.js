const express = require("express");
const catchAsync = require("../utils/catchAsync");

const {
  getPortfolio,
  addHolding,
  updateHolding,
  removeHolding
} = require("../controllers/portfolioController");

const validateRequest = require("../middleware/validateRequest");

const {
  portfolioSymbolValidator,
  addHoldingValidator,
  updateHoldingValidator
} = require("../validators/portfolioValidators");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Every portfolio route requires authentication.
router.use(protect);

// GET: View the logged-in user's portfolio.
router.get(
  "/",
  catchAsync(getPortfolio)
);

// POST: Add a holding.
router.post(
  "/",
  addHoldingValidator,
  validateRequest,
  catchAsync(addHolding)
);

// PATCH: Update a holding.
router.patch(
  "/:symbol",
  portfolioSymbolValidator,
  updateHoldingValidator,
  validateRequest,
  catchAsync(updateHolding)
);

// DELETE: Remove a holding.
router.delete(
  "/:symbol",
  portfolioSymbolValidator,
  validateRequest,
  catchAsync(removeHolding)
);

module.exports = router;