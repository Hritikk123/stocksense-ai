
const logExternalApiSuccess = (provider, operation, details = {}) => {
  console.info("[External API Success]", {
    provider,
    operation,
    ...details,
    timestamp: new Date().toISOString()
  });
};

const logExternalApiError = (provider, operation, error) => {
  console.error("[External API Error]", {
    provider,
    operation,
    message: error.message,
    statusCode: error.statusCode || 500,
    timestamp: new Date().toISOString()
  });
};

module.exports = {
  logExternalApiSuccess,
  logExternalApiError
};
