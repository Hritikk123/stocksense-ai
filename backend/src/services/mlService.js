
const { ML_SERVICE_URL } = require("../config/env");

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


async function preparePredictionDataset({ symbol, historicalData }) {
  const response = await fetch(
    `${ML_SERVICE_URL}/stocks/prediction-dataset`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        symbol,
        historical_data: historicalData,
      }),
      signal: AbortSignal.timeout(15000),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.detail || "Failed to prepare prediction dataset"
    );
  }

  return result;
}


async function trainStockModel({ symbol, records }) {
  const response = await fetch(
    `${ML_SERVICE_URL}/stocks/train`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        symbol,
        records,
      }),
      signal: AbortSignal.timeout(30000),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.detail || "Failed to train stock prediction model"
    );
  }

  return result;
}

async function predictStock({ symbol, historicalData }) {
  const response = await fetch(
    `${ML_SERVICE_URL}/stocks/predict`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        symbol,
        historical_data: historicalData,
      }),
      signal: AbortSignal.timeout(30000),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    const error = new Error(
      result.detail || "Failed to predict stock price"
    );
    error.statusCode = response.status;
    throw error;
  }

  return result;
}


async function getStockModelMetrics(symbol) {
  const response = await fetch(
    `${ML_SERVICE_URL}/stocks/${encodeURIComponent(symbol)}/model-metrics`,
    {
      method: "GET",
      signal: AbortSignal.timeout(10000),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    const error = new Error(
      result.detail || "Failed to retrieve model metrics"
    );

    error.statusCode = response.status;
    throw error;
  }

  return result;
}




module.exports = {
  analysePortfolio,
  analyseHistoricalStock,
  preparePredictionDataset,
  trainStockModel,
  predictStock,
  getStockModelMetrics
};
