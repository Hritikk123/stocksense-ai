
import {
  describe,
  it,
  expect,
  vi,
  afterEach
} from "vitest";

import Stock from "../../src/models/Stock.js";
import stockService from "../../src/services/stockService.js";

const {
  getAllStocks,
  getStockBySymbol,
  createStock,
  updateStock,
  updateStockFields,
  deleteStock
} = stockService;

describe("Stock Service Unit Tests", () => {
  const mockStock = {
    _id: "654321abcdef123456789012",
    symbol: "AAPL",
    companyName: "Apple Inc",
    price: 250,
    currency: "USD",
    sector: "Technology"
  };

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("getAllStocks", () => {
    it("should return all stocks", async () => {
      vi.spyOn(Stock, "find").mockResolvedValue([mockStock]);

      const result = await getAllStocks();

      expect(Stock.find).toHaveBeenCalledWith({});
      expect(result).toHaveLength(1);
      expect(result[0].symbol).toBe("AAPL");
    });

    it("should filter stocks by search symbol", async () => {
      vi.spyOn(Stock, "find").mockResolvedValue([mockStock]);

      await getAllStocks("AAP");

      expect(Stock.find).toHaveBeenCalledWith({
        symbol: {
          $regex: "AAP",
          $options: "i"
        }
      });
    });
  });

  describe("getStockBySymbol", () => {
    it("should return a stock by symbol", async () => {
      vi.spyOn(Stock, "findOne").mockResolvedValue(mockStock);

      const result = await getStockBySymbol("aapl");

      expect(Stock.findOne).toHaveBeenCalledWith({
        symbol: "AAPL"
      });

      expect(result.symbol).toBe("AAPL");
    });

    it("should throw 404 when stock does not exist", async () => {
      vi.spyOn(Stock, "findOne").mockResolvedValue(null);

      await expect(
        getStockBySymbol("UNKNOWN")
      ).rejects.toMatchObject({
        statusCode: 404,
        message: "Stock not found"
      });
    });
  });

  describe("createStock", () => {
    it("should create a new stock", async () => {
      vi.spyOn(Stock, "create").mockResolvedValue(mockStock);

      const result = await createStock(mockStock);

      expect(Stock.create).toHaveBeenCalledWith(mockStock);
      expect(result.symbol).toBe("AAPL");
    });
  });

  describe("updateStock", () => {
    it("should replace an existing stock", async () => {
      vi.spyOn(Stock, "findOneAndUpdate")
        .mockResolvedValue(mockStock);

      const updateData = {
        companyName: "Apple Inc",
        price: 260
      };

      const result = await updateStock("aapl", updateData);

      expect(Stock.findOneAndUpdate).toHaveBeenCalledWith(
        { symbol: "AAPL" },
        updateData,
        { new: true, runValidators: true }
      );

      expect(result.symbol).toBe("AAPL");
    });

    it("should throw 404 when the stock to update does not exist", async () => {
      vi.spyOn(Stock, "findOneAndUpdate").mockResolvedValue(null);

      await expect(
        updateStock("UNKNOWN", {})
      ).rejects.toMatchObject({
        statusCode: 404
      });
    });
  });

  describe("updateStockFields", () => {
    it("should update selected stock fields", async () => {
      vi.spyOn(Stock, "findOneAndUpdate")
        .mockResolvedValue({
          ...mockStock,
          price: 270
        });

      const updateData = { price: 270 };

      const result = await updateStockFields("aapl", updateData);

      expect(Stock.findOneAndUpdate).toHaveBeenCalledWith(
        { symbol: "AAPL" },
        updateData,
        { new: true, runValidators: true }
      );

      expect(result.price).toBe(270);
    });

    it("should throw 404 when the stock does not exist", async () => {
      vi.spyOn(Stock, "findOneAndUpdate").mockResolvedValue(null);

      await expect(
        updateStockFields("UNKNOWN", { price: 270 })
      ).rejects.toMatchObject({
        statusCode: 404
      });
    });
  });

  describe("deleteStock", () => {
    it("should delete a stock successfully", async () => {
      vi.spyOn(Stock, "findOneAndDelete")
        .mockResolvedValue(mockStock);

      const result = await deleteStock("aapl");

      expect(Stock.findOneAndDelete).toHaveBeenCalledWith({
        symbol: "AAPL"
      });

      expect(result.symbol).toBe("AAPL");
    });

    it("should throw 404 when the stock to delete does not exist", async () => {
      vi.spyOn(Stock, "findOneAndDelete").mockResolvedValue(null);

      await expect(
        deleteStock("UNKNOWN")
      ).rejects.toMatchObject({
        statusCode: 404
      });
    });
  });
});
