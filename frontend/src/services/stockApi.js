
import api from "./api";

// Fetch all stocks
export const getStocks = async (params = {}) => {
  const response = await api.get("/stocks", { params });
  return response.data;
};

// Fetch a stock by symbol
export const getStockBySymbol = async (symbol) => {
  const response = await api.get(
    `/stocks/${encodeURIComponent(symbol)}`
  );

  return response.data;
};

// Create a new stock
export const createStock = async (stockData) => {
  const response = await api.post("/stocks", stockData);
  return response.data;
};

// Replace an existing stock
export const updateStock = async (symbol, stockData) => {
  const response = await api.put(
    `/stocks/${encodeURIComponent(symbol)}`,
    stockData
  );

  return response.data;
};

// Update selected stock fields
export const updateStockFields = async (symbol, updateData) => {
  const response = await api.patch(
    `/stocks/${encodeURIComponent(symbol)}`,
    updateData
  );

  return response.data;
};

// Delete a stock
export const deleteStock = async (symbol) => {
  const response = await api.delete(
    `/stocks/${encodeURIComponent(symbol)}`
  );

  return response.data;
};
