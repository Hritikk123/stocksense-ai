
const env = require("../config/env");

const analysePortfolio = async (portfolioData) => {
  try {
    const response = await fetch(
      `${env.ML_SERVICE_URL}/portfolio/analysis`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(portfolioData),
        signal: AbortSignal.timeout(10000),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      const error = new Error(
        data.detail || "ML service rejected the request"
      );

      error.statusCode = response.status;
      throw error;
    }

    return data;
  } catch (error) {
    if (
      error.name === "TimeoutError" ||
      error.name === "AbortError"
    ) {
      const timeoutError = new Error(
        "ML service request timed out"
      );
      timeoutError.statusCode = 504;
      throw timeoutError;
    }

    if (error.statusCode) {
      throw error;
    }

    const serviceError = new Error(
      "Unable to communicate with ML service"
    );

    serviceError.statusCode = 503;
    throw serviceError;
  }
};


// Analyse historical stock data using Python.
const analyseHistoricalStock = async ({
  symbol,
  prices,
  smaWindow = 20,
}) => {
  try {
    const response = await fetch(
      `${env.ML_SERVICE_URL}/stocks/analysis`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          symbol,
          prices,
          sma_window: smaWindow,
        }),
        signal: AbortSignal.timeout(10000),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      const error = new Error(
        data.detail || "Stock analysis failed"
      );

      error.statusCode = response.status;
      throw error;
    }

    return data;
  } catch (error) {
    if (
      error.name === "TimeoutError" ||
      error.name === "AbortError"
    ) {
      const timeoutError = new Error(
        "ML service request timed out"
      );
      timeoutError.statusCode = 504;
      throw timeoutError;
    }

    if (error.statusCode) {
      throw error;
    }

    const serviceError = new Error(
      "Unable to communicate with ML service"
    );

    serviceError.statusCode = 503;
    throw serviceError;
  }
};


module.exports = {
  analysePortfolio,
  analyseHistoricalStock,
};
