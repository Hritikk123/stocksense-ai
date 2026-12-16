
import api from "./api";

// Predict the next closing price for a stock
export const predictStock = async (symbol) => {
  const response = await api.post(
    `/ml/stocks/${encodeURIComponent(symbol)}/predict`
  );

  return response.data;
};
