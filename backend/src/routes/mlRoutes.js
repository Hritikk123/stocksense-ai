
const express = require("express");

const mlController = require("../controllers/mlController");
const predictionHistoryController = require("../controllers/predictionHistoryController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Historical stock analysis.
router.post(
  "/stocks/:symbol/analysis",
  protect,
  mlController.analyseHistoricalStock
);

// Prepare prediction dataset.
router.post(
  "/stocks/:symbol/prediction-dataset",
  protect,
  mlController.createPredictionDataset
);

// Train historical stock model.
router.post(
  "/stocks/:symbol/train",
  protect,
  mlController.trainHistoricalStockModel
);

// Generate stock prediction and save it.
router.post(
  "/stocks/:symbol/predict",
  protect,
  mlController.predictHistoricalStock
);

// Retrieve model evaluation metrics.
router.get(
  "/stocks/:symbol/model-metrics",
  protect,
  mlController.getHistoricalStockModelMetrics
);

// Get prediction history.
router.get(
  "/prediction-history",
  protect,
  predictionHistoryController.getPredictionHistory
);

// Delete a prediction history record.
router.delete(
  "/prediction-history/:historyId",
  protect,
  predictionHistoryController.deletePredictionHistory
);

module.exports = router;
