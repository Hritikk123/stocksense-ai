
const externalStockService = require("../services/externalStockService");

// Search stocks
const searchStocks = async (req, res) => {
  const { keywords } = req.query;

  const result =
    await externalStockService.searchStocks(keywords);

  res.status(200).json({
    status: "success",
    results: result.results,
    cache: result.cacheStatus,
    data: {
      stocks: result.stocks
    }
  });
};

// Get daily stock data
const getDailyStockData = async (req, res) => {
  const { symbol } = req.params;

  const result =
    await externalStockService.getDailyStockData(
      symbol.toUpperCase()
    );

  res.status(200).json({
    status: "success",
    message: "External stock data fetched successfully",
    cache: result.cacheStatus,
    data: {
      symbol: result.symbol,
      lastRefreshed: result.lastRefreshed,
      prices: result.data
    }
  });
};

module.exports = {
  searchStocks,
  getDailyStockData
};
