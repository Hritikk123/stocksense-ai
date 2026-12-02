
const axios = require("axios");

const AppError = require("../utils/AppError");

const {
  logExternalApiSuccess,
  logExternalApiError
} = require("../utils/externalApiLogger");

const {
  ALPHA_VANTAGE_API_KEY
} = require("../config/env");

const {
  getCache,
  setCache
} = require("./cacheService");

const ALPHA_VANTAGE_URL = "https://www.alphavantage.co/query";

// Send a request to Alpha Vantage
const callAlphaVantage = async (params) => {
  if (!ALPHA_VANTAGE_API_KEY) {
    throw new AppError(
      "Alpha Vantage API key is not configured.",
      500
    );
  }

  try {
    const response = await axios.get(ALPHA_VANTAGE_URL, {
      params: {
        ...params,
        apikey: ALPHA_VANTAGE_API_KEY
      },
      timeout: 10000
    });

    const data = response.data;

logExternalApiSuccess(
  "Alpha Vantage",
  params.function,
  {
    symbol: params.symbol || null
  }
);

    // Check for invalid API requests
    if (data["Error Message"]) {
      throw new AppError(
        "Invalid stock symbol or API request.",
        400
      );
    }

    // Check for provider messages and quota restrictions
    if (data.Note || data.Information) {
      const providerMessage = data.Note || data.Information;

      const isRateLimitMessage =
        /rate limit|call frequency|requests per day|standard API call frequency/i
          .test(providerMessage);

      if (isRateLimitMessage) {
        throw new AppError(
          "Alpha Vantage request limit reached. Please try again later.",
          429
        );
      }

      throw new AppError(
        "Alpha Vantage could not process the request. Check provider access and API configuration.",
        502
      );
    }

    return data;
  } catch (error) {
    // Preserve application errors
    if (error instanceof AppError) {
      throw error;
    }

logExternalApiError(
  "Alpha Vantage",
  params.function,
  error
);

    // Handle timeout
    if (error.code === "ECONNABORTED") {
      throw new AppError(
        "External stock data request timed out.",
        504
      );
    }

    // Handle provider HTTP errors
    if (error.response) {
      throw new AppError(
        "External stock data provider returned an error.",
        502
      );
    }

    // Handle network errors
    throw new AppError(
      "Unable to connect to the external stock data provider.",
      502
    );
  }
};

// Search stocks by company name or symbol
const searchStocks = async (keywords) => {
  const normalizedKeywords = keywords.trim().toLowerCase();
  const cacheKey = `stock-search:${normalizedKeywords}`;

  // Return cached results when available
  const cachedData = getCache(cacheKey);

  if (cachedData) {
    return {
      ...cachedData,
      cacheStatus: "HIT"
    };
  }

  const data = await callAlphaVantage({
    function: "SYMBOL_SEARCH",
    keywords: normalizedKeywords
  });

  const matches = data.bestMatches;

  if (!Array.isArray(matches)) {
    throw new AppError(
      "Unexpected stock search response from provider.",
      502
    );
  }

  const stocks = matches.map((stock) => ({
    symbol: stock["1. symbol"],
    name: stock["2. name"],
    type: stock["3. type"],
    region: stock["4. region"],
    currency: stock["8. currency"],
    matchScore: Number(stock["9. matchScore"])
  }));

  // Remove incomplete records
  const validStocks = stocks.filter(
    (stock) => stock.symbol && stock.name
  );

  const result = {
    stocks: validStocks,
    results: validStocks.length
  };

  // Cache successful search results for 24 hours
  setCache(cacheKey, result, 86400);

  return {
    ...result,
    cacheStatus: "MISS"
  };
};

// Fetch daily stock prices
const getDailyStockData = async (symbol) => {
  const normalizedSymbol = symbol.trim().toUpperCase();
  const cacheKey = `daily-stock:${normalizedSymbol}`;

  // Check cache first
  const cachedData = getCache(cacheKey);

  if (cachedData) {
    return {
      ...cachedData,
      cacheStatus: "HIT"
    };
  }

  const data = await callAlphaVantage({
    function: "TIME_SERIES_DAILY",
    symbol: normalizedSymbol,
    outputsize: "compact"
  });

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

  const prices = Object.entries(timeSeries).map(([date, values]) => {
    const open = Number(values["1. open"]);
    const high = Number(values["2. high"]);
    const low = Number(values["3. low"]);
    const close = Number(values["4. close"]);
    const volume = Number(values["5. volume"]);

    return {
      date,
      open,
      high,
      low,
      close,
      volume
    };
  });

  // Validate the returned price records
  const validPrices = prices.filter((price) => {
    return (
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
  });

  if (validPrices.length === 0) {
    throw new AppError(
      "The provider returned no valid daily stock prices.",
      502
    );
  }

  const result = {
    symbol:
      data["Meta Data"]?.["2. Symbol"] || normalizedSymbol,
    lastRefreshed:
      data["Meta Data"]?.["3. Last Refreshed"] || null,
    data: validPrices
  };

  // Cache successful daily stock data for 6 hours
  setCache(cacheKey, result, 21600);

  return {
    ...result,
    cacheStatus: "MISS"
  };
};

module.exports = {
  searchStocks,
  getDailyStockData
};
