
import {
  describe,
  it,
  expect,
  beforeEach
} from "vitest";

import cacheService from "../../src/services/cacheService.js";

const {
  getCache,
  setCache,
  hasCache,
  deleteCache,
  clearCache
} = cacheService;

describe("Cache Service Unit Tests", () => {
  beforeEach(() => {
    clearCache();
  });

  it("should store and retrieve cached data", () => {
    const stockData = {
      symbol: "AAPL",
      price: 250
    };

    setCache("stock:AAPL", stockData);

    expect(getCache("stock:AAPL")).toEqual(stockData);
  });

  it("should return undefined for a missing cache key", () => {
    expect(getCache("missing-key")).toBeUndefined();
  });

  it("should identify whether a cache key exists", () => {
    setCache("stock:AAPL", { price: 250 });

    expect(hasCache("stock:AAPL")).toBe(true);
    expect(hasCache("stock:UNKNOWN")).toBe(false);
  });

  it("should delete a cached item", () => {
  setCache("stock:AAPL", { price: 250 });

  deleteCache("stock:AAPL");

  expect(hasCache("stock:AAPL")).toBe(false);
  expect(getCache("stock:AAPL")).toBeUndefined();
  });

  it("should clear all cached items", () => {
    setCache("stock:AAPL", { price: 250 });
    setCache("stock:IBM", { price: 300 });

    clearCache();

    expect(hasCache("stock:AAPL")).toBe(false);
    expect(hasCache("stock:IBM")).toBe(false);
  });

  it("should support a custom cache expiration time", async () => {
    setCache("temporary-key", "temporary-value", 0.05);

    expect(getCache("temporary-key")).toBe("temporary-value");

    await new Promise((resolve) => setTimeout(resolve, 100));

    expect(getCache("temporary-key")).toBeUndefined();
  });
});
