import api from "./api";

export const getPortfolio = async () => {
  const response = await api.get("/portfolio");
  return response.data;
};

export const addHolding = async (holdingData) => {
  const response = await api.post("/portfolio", holdingData);
  return response.data;
};

export const updateHolding = async (symbol, updateData) => {
  const response = await api.patch(
    `/portfolio/${encodeURIComponent(symbol)}`,
    updateData
  );

  return response.data;
};

export const removeHolding = async (symbol) => {
  const response = await api.delete(
    `/portfolio/${encodeURIComponent(symbol)}`
  );

  return response.data;
};