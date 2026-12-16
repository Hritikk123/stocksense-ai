
import { useMutation } from "@tanstack/react-query";
import { predictStock } from "../services/mlApi";

const useStockPrediction = () => {
  return useMutation({
    mutationFn: (symbol) => predictStock(symbol),
  });
};

export default useStockPrediction;
