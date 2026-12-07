
import api from "./api";

export const getPriceAlerts = async () => {
  const response = await api.get("/price-alerts");
  return response.data;
};

export const createPriceAlert = async (alertData) => {
  const response = await api.post("/price-alerts", alertData);
  return response.data;
};

export const updatePriceAlert = async ({ alertId, updateData }) => {
  const response = await api.patch(
    `/price-alerts/${encodeURIComponent(alertId)}`,
    updateData
  );
  return response.data;
};

export const deletePriceAlert = async (alertId) => {
  const response = await api.delete(
    `/price-alerts/${encodeURIComponent(alertId)}`
  );
  return response.data;
};
