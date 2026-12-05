
import { useQuery } from "@tanstack/react-query";
import {
  getStocks,
  getStockBySymbol,
} from "../services/stockApi";

// Fetch all stocks
export const useStocks = (params = {}) => {
  return useQuery({
    queryKey: ["stocks", params],
    queryFn: () => getStocks(params),
  });
};

// Fetch one stock
export const useStock = (symbol) => {
  return useQuery({
    queryKey: ["stocks", symbol],
    queryFn: () => getStockBySymbol(symbol),
    enabled: Boolean(symbol),
  });
};
