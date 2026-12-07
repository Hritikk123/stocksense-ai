const express = require("express");
const catchAsync = require("../utils/catchAsync");

const {
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist
} = require("../controllers/watchlistController");

const validateRequest = require("../middleware/validateRequest");

const {
  watchlistSymbolValidator
} = require("../validators/watchlistValidators");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Every watchlist route requires authentication.
router.use(protect);

// GET: View the logged-in user's watchlist.
router.get(
  "/",
  catchAsync(getWatchlist)
);

// POST: Add a stock to the logged-in user's watchlist.
router.post(
  "/:symbol",
  watchlistSymbolValidator,
  validateRequest,
  catchAsync(addToWatchlist)
);

// DELETE: Remove a stock from the logged-in user's watchlist.
router.delete(
  "/:symbol",
  watchlistSymbolValidator,
  validateRequest,
  catchAsync(removeFromWatchlist)
);

module.exports = router;