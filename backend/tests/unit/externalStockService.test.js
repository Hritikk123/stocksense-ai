
import { describe, it, expect, vi, beforeEach } from "vitest";

import serviceModule from "../../src/services/externalStockService.js";

const { createExternalStockService } = serviceModule;

describe("External Stock Service", () => {
  let httpClient;
  let cache;
  let logger;
  let externalStockService;

  beforeEach(() => {
    // Fake Axios client
    httpClient = {
      get: vi.fn()
    };

    // Fake cache
    cache = {
      get: vi.fn().mockReturnValue(undefined),
      set: vi.fn()
    };

    // Fake logger
    logger = {
      success: vi.fn(),
      error: vi.fn()
    };

    // Create service with fake dependencies
    externalStockService = createExternalStockService({
      httpClient,
      cache,
      apiKey: "test-api-key",
      logger
    });
  });

  // Test 1: Search stocks successfully
  it("should search stocks successfully", async () => {
    httpClient.get.mockResolvedValue({
      data: {
        bestMatches: [
          {
            "1. symbol": "AAPL",
            "2. name": "Apple Inc",
            "3. type": "Equity",
            "4. region": "United States",
            "8. currency": "USD",
            "9. matchScore": "0.9"
          }
        ]
      }
    });

    const result =
      await externalStockService.searchStocks("Apple");

    expect(result.cacheStatus).toBe("MISS");
    expect(result.results).toBe(1);
    expect(result.stocks[0].symbol).toBe("AAPL");

    expect(httpClient.get).toHaveBeenCalledTimes(1);
    expect(cache.set).toHaveBeenCalledTimes(1);
  });

  // Test 2: Return cached search results
  it("should return cached search results without calling the provider", async () => {
    cache.get.mockReturnValue({
      stocks: [
        {
          symbol: "AAPL",
          name: "Apple Inc"
        }
      ],
      results: 1
    });

    const result =
      await externalStockService.searchStocks("Apple");

    expect(result.cacheStatus).toBe("HIT");
    expect(result.results).toBe(1);

    expect(httpClient.get).not.toHaveBeenCalled();
  });

  // Test 3: Fetch daily stock prices
  it("should fetch daily stock prices successfully", async () => {
    httpClient.get.mockResolvedValue({
      data: {
        "Meta Data": {
          "2. Symbol": "IBM",
          "3. Last Refreshed": "2026-12-01"
        },
        "Time Series (Daily)": {
          "2026-12-01": {
            "1. open": "250.00",
            "2. high": "255.00",
            "3. low": "248.00",
            "4. close": "253.00",
            "5. volume": "1000000"
          }
        }
      }
    });

    const result =
      await externalStockService.getDailyStockData("ibm");

    expect(result.symbol).toBe("IBM");
    expect(result.cacheStatus).toBe("MISS");
    expect(result.data).toHaveLength(1);

    expect(result.data[0].close).toBe(253);
    expect(typeof result.data[0].close).toBe("number");

    expect(cache.set).toHaveBeenCalledTimes(1);
  });

  // Test 4: Provider rate limit
  it("should return a 429 application error when provider rate limit is reached", async () => {
    httpClient.get.mockResolvedValue({
      data: {
        Note: "Thank you for using Alpha Vantage! Our standard API call frequency is limited."
      }
    });

    await expect(
      externalStockService.searchStocks("Apple")
    ).rejects.toMatchObject({
      statusCode: 429
    });

    expect(cache.set).not.toHaveBeenCalled();
  });

  // Test 5: Invalid provider response
  it("should reject an unexpected search response", async () => {
    httpClient.get.mockResolvedValue({
      data: {
        message: "Unexpected response"
      }
    });

    await expect(
      externalStockService.searchStocks("Apple")
    ).rejects.toMatchObject({
      statusCode: 502
    });

    expect(cache.set).not.toHaveBeenCalled();
  });

  // Test 6: Network failure
  it("should handle provider network failures", async () => {
    httpClient.get.mockRejectedValue(
      new Error("Network connection failed")
    );

    await expect(
      externalStockService.searchStocks("Apple")
    ).rejects.toMatchObject({
      statusCode: 502
    });

    expect(logger.error).toHaveBeenCalledTimes(1);
  });

  // Test 7: Missing API key
  it("should reject requests when the API key is missing", async () => {
    const serviceWithoutKey = createExternalStockService({
      httpClient,
      cache,
      apiKey: "",
      logger
    });

    await expect(
      serviceWithoutKey.searchStocks("Apple")
    ).rejects.toMatchObject({
      statusCode: 500
    });

    expect(httpClient.get).not.toHaveBeenCalled();
  });
});
