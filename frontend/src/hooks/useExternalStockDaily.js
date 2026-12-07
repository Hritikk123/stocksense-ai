import { useQuery } from "@tanstack/react-query";
import { getExternalStockDailyData } from "../services/externalStockApi";

const useExternalStockDaily = (symbol) => {
  return useQuery({
    queryKey: ["external-stock-daily", symbol],
    queryFn: () => getExternalStockDailyData(symbol),
    enabled: Boolean(symbol),
    staleTime: 6 * 60 * 60 * 1000,
    retry: 1,
  });
};

export default useExternalStockDaily;