const express = require("express");

const mlController = require("../controllers/mlController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Analyse historical stock data.
router.post(
  "/stocks/:symbol/analysis",
  protect,
  mlController.analyseHistoricalStock
);

module.exports = router;