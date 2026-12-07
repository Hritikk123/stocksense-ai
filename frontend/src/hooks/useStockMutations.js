
import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createStock,
  updateStock,
  deleteStock,
} from "../services/stockApi";

const useStockMutations = () => {
  const queryClient = useQueryClient();

  const refreshStocks = () => {
    queryClient.invalidateQueries({
      queryKey: ["stocks"],
    });
  };

  const createStockMutation = useMutation({
    mutationFn: createStock,
    onSuccess: refreshStocks,
  });

  const updateStockMutation = useMutation({
    mutationFn: ({ symbol, stockData }) =>
      updateStock(symbol, stockData),
    onSuccess: refreshStocks,
  });

  const deleteStockMutation = useMutation({
    mutationFn: deleteStock,
    onSuccess: refreshStocks,
  });

  return {
    createStockMutation,
    updateStockMutation,
    deleteStockMutation,
  };
};

export default useStockMutations;
