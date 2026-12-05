
import api from "./api";

// Search stocks using Alpha Vantage
export const searchExternalStocks = async (keywords) => {
  const response = await api.get("/external-stocks/search", {
    params: { keywords },
  });

  return response.data;
};

// Fetch daily historical stock data
export const getExternalStockDailyData = async (symbol) => {
  const response = await api.get(
    `/external-stocks/${encodeURIComponent(symbol)}/daily`
  );

  return response.data;
};
