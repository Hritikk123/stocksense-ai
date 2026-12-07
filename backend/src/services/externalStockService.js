
const axios = require("axios");

const AppError = require("../utils/AppError");

const { ALPHA_VANTAGE_API_KEY } = require("../config/env");

const {
  getCache,
  setCache,
} = require("./cacheService");

const {
  logExternalApiSuccess,
  logExternalApiError,
} = require("../utils/externalApiLogger");

const ALPHA_VANTAGE_URL = "https://www.alphavantage.co/query";

const createExternalStockService = ({
  httpClient = axios,
  cache = { get: getCache, set: setCache },
  apiKey = ALPHA_VANTAGE_API_KEY,
  logger = {
    success: logExternalApiSuccess,
    error: logExternalApiError,
  },
} = {}) => {
  // Common Alpha Vantage request function
  const callAlphaVantage = async (params) => {
    if (!apiKey) {
      throw new AppError(
        "Alpha Vantage API key is not configured.",
        500
      );
    }

    try {
      const response = await httpClient.get(ALPHA_VANTAGE_URL, {
        params: {
          ...params,
          apikey: apiKey,
        },
        timeout: 10000,
      });

      const data = response.data;

      if (data["Error Message"]) {
        throw new AppError(
          "Invalid stock symbol or API request.",
          400
        );
      }

      if (data.Note || data.Information) {
        const providerMessage = data.Note || data.Information;

        const isRateLimitMessage =
          /rate limit|call frequency|requests per day|standard API call frequency/i.test(
            providerMessage
          );

        if (isRateLimitMessage) {
          throw new AppError(
            "Alpha Vantage request limit reached. Please try again later.",
            429
          );
        }

        throw new AppError(
          "Alpha Vantage could not process the request.",
          502
        );
      }

      logger.success("Alpha Vantage", params.function, {
        symbol: params.symbol || null,
      });

      return data;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      logger.error("Alpha Vantage", params.function, error);

      if (error.code === "ECONNABORTED") {
        throw new AppError(
          "External stock data request timed out.",
          504
        );
      }

      if (error.response) {
        throw new AppError(
          "External stock data provider returned an error.",
          502
        );
      }

      throw new AppError(
        "Unable to connect to the external stock data provider.",
        502
      );
    }
  };

  // Search for stocks
  const searchStocks = async (keywords) => {
    const normalizedKeywords = keywords.trim().toLowerCase();
    const cacheKey = `stock-search:${normalizedKeywords}`;

    const cachedData = cache.get(cacheKey);

    if (cachedData) {
      return {
        ...cachedData,
        cacheStatus: "HIT",
      };
    }

    const data = await callAlphaVantage({
      function: "SYMBOL_SEARCH",
      keywords: normalizedKeywords,
    });

    const matches = data.bestMatches;

    if (!Array.isArray(matches)) {
      throw new AppError(
        "Unexpected stock search response from provider.",
        502
      );
    }

    const stocks = matches
      .map((stock) => ({
        symbol: stock["1. symbol"],
        name: stock["2. name"],
        type: stock["3. type"],
        region: stock["4. region"],
        currency: stock["8. currency"],
        matchScore: Number(stock["9. matchScore"]),
      }))
      .filter((stock) => stock.symbol && stock.name);

    const result = {
      stocks,
      results: stocks.length,
    };

    cache.set(cacheKey, result, 86400);

    return {
      ...result,
      cacheStatus: "MISS",
    };
  };

  // Fetch daily data for a stock.
  // If an unqualified symbol is rejected, try its BSE symbol.
  const getDailyStockData = async (symbol) => {
    const normalizedSymbol = symbol.trim().toUpperCase();
    const cacheKey = `daily-stock:${normalizedSymbol}`;

    const cachedData = cache.get(cacheKey);

    if (cachedData) {
      return {
        ...cachedData,
        cacheStatus: "HIT",
      };
    }

    let providerSymbol = normalizedSymbol;
    let data;

    try {
      data = await callAlphaVantage({
        function: "TIME_SERIES_DAILY",
        symbol: providerSymbol,
        outputsize: "compact",
      });
    } catch (error) {
      const canTryBSE =
        error.statusCode === 400 &&
        !normalizedSymbol.includes(".");

      if (!canTryBSE) {
        throw error;
      }

      providerSymbol = `${normalizedSymbol}.BSE`;

      data = await callAlphaVantage({
        function: "TIME_SERIES_DAILY",
        symbol: providerSymbol,
        outputsize: "compact",
      });
    }

    const timeSeries = data["Time Series (Daily)"];

    if (
      !timeSeries ||
      typeof timeSeries !== "object" ||
      Array.isArray(timeSeries)
    ) {
      throw new AppError(
        "Daily stock data is missing or has an unexpected format.",
        502
      );
    }

    const prices = Object.entries(timeSeries).map(
      ([date, values]) => ({
        date,
        open: Number(values["1. open"]),
        high: Number(values["2. high"]),
        low: Number(values["3. low"]),
        close: Number(values["4. close"]),
        volume: Number(values["5. volume"]),
      })
    );

    const validPrices = prices.filter(
      (price) =>
        Number.isFinite(price.open) &&
        Number.isFinite(price.high) &&
        Number.isFinite(price.low) &&
        Number.isFinite(price.close) &&
        Number.isFinite(price.volume) &&
        price.open > 0 &&
        price.high > 0 &&
        price.low > 0 &&
        price.close > 0 &&
        price.volume >= 0 &&
        price.high >= price.low
    );

    if (validPrices.length === 0) {
      throw new AppError(
        "The provider returned no valid daily stock prices.",
        502
      );
    }

    const result = {
      symbol:
        data["Meta Data"]?.["2. Symbol"] || providerSymbol,
      providerSymbol,
      lastRefreshed:
        data["Meta Data"]?.["3. Last Refreshed"] || null,
      data: validPrices,
    };

    cache.set(cacheKey, result, 21600);

    return {
      ...result,
      cacheStatus: "MISS",
    };
  };

  return {
    searchStocks,
    getDailyStockData,
  };
};

// Default instance used by the real Express application
const externalStockService = createExternalStockService();

module.exports = {
  ...externalStockService,
  createExternalStockService,
};
