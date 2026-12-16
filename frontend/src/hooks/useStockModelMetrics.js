import { useQuery } from "@tanstack/react-query";
import { getStockModelMetrics } from "../services/modelMetricsApi";

const useStockModelMetrics = (symbol) => {
  return useQuery({
    queryKey: ["stock-model-metrics", symbol],
    queryFn: () => getStockModelMetrics(symbol),
    enabled: Boolean(symbol),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
};

export default useStockModelMetrics;