
const externalStockService = require("../services/externalStockService");
const mlService = require("../services/mlService");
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

  // Fetch historical prices using our existing Alpha Vantage service.
  const historicalData =
    await externalStockService.getDailyStockData(symbol);

  // Alpha Vantage returns newest first.
  // Python analysis expects oldest first.
  const orderedPrices = [...historicalData.data].reverse();

  // Extract closing prices only.
  const closingPrices = orderedPrices.map(
    (price) => price.close
  );

  if (closingPrices.length < 3) {
    throw new AppError(
      "At least three historical prices are required.",
      422
    );
  }

  // Send the closing prices to Python.
  const analysis = await mlService.analyseHistoricalStock({
    symbol: historicalData.symbol,
    prices: closingPrices,
    smaWindow,
  });

  res.status(200).json({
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


async function createPredictionDataset(req, res, next) {
  try {
    const symbol = req.params.symbol.trim().toUpperCase();

    // Fetch historical OHLCV data from Alpha Vantage.
    const historicalData =
      await externalStockService.getDailyStockData(symbol);

    if (!historicalData.data || historicalData.data.length < 7) {
      return res.status(400).json({
        status: "fail",
        message: "At least 7 historical records are required.",
      });
    }

    // Alpha Vantage returns newest-first.
    // Python needs oldest-first.
    const chronologicalData = [...historicalData.data].reverse();

    // Send the complete OHLCV records to Python.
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


async function trainHistoricalStockModel(req, res, next) {
  try {
    const symbol = req.params.symbol.trim().toUpperCase();

    // Step 1: Fetch actual historical stock data.
    const historicalData =
      await externalStockService.getDailyStockData(symbol);

    if (!historicalData.data || historicalData.data.length < 7) {
      return res.status(400).json({
        status: "fail",
        message: "Insufficient historical stock data.",
      });
    }

    // Step 2: Convert newest-first records into chronological order.
    const chronologicalData = [...historicalData.data].reverse();

    // Step 3: Prepare the dataset using Python/Pandas.
    const preparedResult = await mlService.preparePredictionDataset({
      symbol: historicalData.symbol,
      historicalData: chronologicalData,
    });

    // Step 4: Train the model using the prepared records.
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

    // Alpha Vantage returns newest-first.
    // Python expects oldest-first.
    const chronologicalData = [...historicalData.data].reverse();

    const result = await mlService.predictStock({
      symbol: historicalData.symbol,
      historicalData: chronologicalData,
    });

    return res.status(200).json({
      status: "success",
      message: "Historical stock prediction completed successfully",
      data: {
        symbol: historicalData.symbol,
        providerSymbol: historicalData.providerSymbol,
        lastRefreshed: historicalData.lastRefreshed,
        prediction: result.data,
      },
    });
  } catch (error) {
    next(error);
  }
}


module.exports = {
  analyseHistoricalStock,
  createPredictionDataset,
  trainHistoricalStockModel,
  predictHistoricalStock
};
