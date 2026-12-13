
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


module.exports = {
  analyseHistoricalStock,
};
