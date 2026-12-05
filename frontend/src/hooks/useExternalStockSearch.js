
import { useQuery } from "@tanstack/react-query";
import { searchExternalStocks } from "../services/externalStockApi";

const useExternalStockSearch = (keywords = "") => {
  return useQuery({
    queryKey: ["external-stock-search", keywords],
    queryFn: () => searchExternalStocks(keywords),
    enabled: keywords.trim().length >= 2,
  });
};

export default useExternalStockSearch;
