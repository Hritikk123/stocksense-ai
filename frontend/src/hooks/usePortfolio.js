import { useQuery } from "@tanstack/react-query";
import { getPortfolio } from "../services/portfolioApi";

export const usePortfolio = () => {
  return useQuery({
    queryKey: ["portfolio"],
    queryFn: getPortfolio,
    staleTime: 30 * 1000,
  });
};