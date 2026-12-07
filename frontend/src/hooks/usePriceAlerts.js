
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getPriceAlerts,
  createPriceAlert,
  updatePriceAlert,
  deletePriceAlert,
} from "../services/priceAlertApi";

export const PRICE_ALERTS_QUERY_KEY = ["price-alerts"];

export const usePriceAlerts = () => {
  return useQuery({
    queryKey: PRICE_ALERTS_QUERY_KEY,
    queryFn: getPriceAlerts,
    staleTime: 30 * 1000,
    retry: 1,
  });
};

export const usePriceAlertMutations = () => {
  const queryClient = useQueryClient();

  const refreshPriceAlerts = () =>
    queryClient.invalidateQueries({
      queryKey: PRICE_ALERTS_QUERY_KEY,
    });

  const createMutation = useMutation({
    mutationFn: createPriceAlert,
    onSuccess: refreshPriceAlerts,
  });

  const updateMutation = useMutation({
    mutationFn: updatePriceAlert,
    onSuccess: refreshPriceAlerts,
  });

  const deleteMutation = useMutation({
    mutationFn: deletePriceAlert,
    onSuccess: refreshPriceAlerts,
  });

  return {
    createMutation,
    updateMutation,
    deleteMutation,
  };
};
