import api from "./api";

export const getStockModelMetrics = async (symbol) => {
  const response = await api.get(
    `/ml/stocks/${encodeURIComponent(symbol)}/model-metrics`
  );

  return response.data;
};