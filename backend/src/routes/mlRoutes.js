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

router.post(
  "/stocks/:symbol/prediction-dataset",
  protect,
  mlController.createPredictionDataset
);

router.post(
  "/stocks/:symbol/train",
  protect,
  mlController.trainHistoricalStockModel
);

router.post(
  "/stocks/:symbol/predict",
  protect,
  mlController.predictHistoricalStock
);

module.exports = router;