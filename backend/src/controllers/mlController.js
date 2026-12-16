
const externalStockService = require("../services/externalStockService");
const mlService = require("../services/mlService");
const PredictionHistory = require("../models/PredictionHistory");
const AppError = require("../utils/AppError");

// Analyse a stock using historical market data.
const analyseHistoricalStock = async (req, res) => {
  const symbol = req.params.symbol.trim().toUpperCase();
  const smaWindow = Number(req.query.smaWindow) || 20;

  if (!/^[A-Z0-9.-]{1,15}$/.test(symbol)) {
    throw new AppError("Invalid stock symbol.", 400);
  }

  if (
    !Number.isInteger(smaWindow) ||
    smaWindow < 2 ||
    smaWindow > 200
  ) {
    throw new AppError(
      "SMA window must be an integer between 2 and 200.",
      400
    );
  }

  const historicalData =
    await externalStockService.getDailyStockData(symbol);

  // Alpha Vantage returns newest first.
  const orderedPrices = [...historicalData.data].reverse();

  const closingPrices = orderedPrices.map(
    (price) => price.close
  );

  if (closingPrices.length < 3) {
    throw new AppError(
      "At least three historical prices are required.",
      422
    );
  }

  const analysis = await mlService.analyseHistoricalStock({
    symbol: historicalData.symbol,
    prices: closingPrices,
    smaWindow,
  });

  return res.status(200).json({
    status: "success",
    message: "Historical stock analysis completed successfully",
    data: {
      symbol: historicalData.symbol,
      providerSymbol: historicalData.providerSymbol,
      lastRefreshed: historicalData.lastRefreshed,
      recordsAnalysed: closingPrices.length,
      analysis,
    },
  });
};

// Prepare a prediction dataset.
async function createPredictionDataset(req, res, next) {
  try {
    const symbol = req.params.symbol.trim().toUpperCase();

    const historicalData =
      await externalStockService.getDailyStockData(symbol);

    if (!historicalData.data || historicalData.data.length < 7) {
      return res.status(400).json({
        status: "fail",
        message: "At least 7 historical records are required.",
      });
    }

    const chronologicalData = [...historicalData.data].reverse();

    const result = await mlService.preparePredictionDataset({
      symbol: historicalData.symbol,
      historicalData: chronologicalData,
    });

    return res.status(200).json({
      status: "success",
      message: "Stock prediction dataset prepared successfully",
      data: {
        symbol: historicalData.symbol,
        providerSymbol: historicalData.providerSymbol,
        lastRefreshed: historicalData.lastRefreshed,
        sourceRecords: chronologicalData.length,
        ...result.data,
      },
    });
  } catch (error) {
    next(error);
  }
}

// Train a historical stock prediction model.
async function trainHistoricalStockModel(req, res, next) {
  try {
    const symbol = req.params.symbol.trim().toUpperCase();

    const historicalData =
      await externalStockService.getDailyStockData(symbol);

    if (!historicalData.data || historicalData.data.length < 7) {
      return res.status(400).json({
        status: "fail",
        message: "Insufficient historical stock data.",
      });
    }

    const chronologicalData = [...historicalData.data].reverse();

    const preparedResult = await mlService.preparePredictionDataset({
      symbol: historicalData.symbol,
      historicalData: chronologicalData,
    });

    const trainingResult = await mlService.trainStockModel({
      symbol: historicalData.symbol,
      records: preparedResult.data.records,
    });

    return res.status(200).json({
      status: "success",
      message: "Historical stock prediction model trained successfully",
      data: {
        symbol: historicalData.symbol,
        providerSymbol: historicalData.providerSymbol,
        lastRefreshed: historicalData.lastRefreshed,
        sourceRecords: chronologicalData.length,
        datasetRecords: preparedResult.data.total_records,
        training: trainingResult.data,
      },
    });
  } catch (error) {
    next(error);
  }
}

// Generate and save a stock prediction.
async function predictHistoricalStock(req, res, next) {
  try {
    const symbol = req.params.symbol.trim().toUpperCase();

    const historicalData =
      await externalStockService.getDailyStockData(symbol);

    if (!historicalData.data || historicalData.data.length < 6) {
      return res.status(400).json({
        status: "error",
        message: "Not enough historical data for prediction",
      });
    }

    const chronologicalData = [...historicalData.data].reverse();

    const result = await mlService.predictStock({
      symbol: historicalData.symbol,
      historicalData: chronologicalData,
    });

    const prediction = result.data;

    // Save prediction for the authenticated user.
    const savedPrediction = await PredictionHistory.create({
      user: req.user._id,
      symbol: historicalData.symbol,
      providerSymbol: historicalData.providerSymbol,
      modelName: prediction.model_name,
      latestPrice: prediction.latest_price,
      predictedNextClose: prediction.predicted_next_close,
      predictedChange: prediction.predicted_change,
      predictedChangePercent: prediction.predicted_change_percent,
      latestDataDate: prediction.latest_data_date,
    });

    return res.status(200).json({
      status: "success",
      message: "Historical stock prediction completed and saved successfully",
      data: {
        symbol: historicalData.symbol,
        providerSymbol: historicalData.providerSymbol,
        lastRefreshed: historicalData.lastRefreshed,
        prediction,
        historyId: savedPrediction._id,
        savedAt: savedPrediction.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
}

// Retrieve model evaluation metrics.
async function getHistoricalStockModelMetrics(req, res, next) {
  try {
    const symbol = req.params.symbol.trim().toUpperCase();

    const result = await mlService.getStockModelMetrics(symbol);

    return res.status(200).json({
      status: "success",
      message: "Stock model metrics retrieved successfully",
      data: result.data,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  analyseHistoricalStock,
  createPredictionDataset,
  trainHistoricalStockModel,
  predictHistoricalStock,
  getHistoricalStockModelMetrics,
};
