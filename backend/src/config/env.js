
require("dotenv").config();

const PORT = Number(process.env.PORT) || 3000;
const NODE_ENV = process.env.NODE_ENV || "development";
const APP_NAME = process.env.APP_NAME || "StockSense AI";

const MONGO_URI = process.env.MONGO_URI;
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1d";
const ML_SERVICE_URL= process.env.ML_SERVICE_URL || "http://localhost:8000";

const ALPHA_VANTAGE_API_KEY =
  process.env.ALPHA_VANTAGE_API_KEY;

// Comma-separated list of allowed frontend origins.
const CORS_ORIGIN = process.env.CORS_ORIGIN || "";

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is missing from environment variables");
}

if (JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must be at least 32 characters long");
}

module.exports = {
  PORT,
  NODE_ENV,
  APP_NAME,
  MONGO_URI,
  JWT_SECRET,
  JWT_EXPIRES_IN,
  ALPHA_VANTAGE_API_KEY,
  CORS_ORIGIN,
  ML_SERVICE_URL
};
