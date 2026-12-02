
require("dotenv").config(); //This reads your .env file and loads its values into process.env.

const PORT = Number(process.env.PORT) || 3000; //Environment variables are read as strings. Number() converts the port into a number.

const NODE_ENV = process.env.NODE_ENV || "development"; //This tells your application which environment it's running in.

const APP_NAME = process.env.APP_NAME || "StockSense AI";

const MONGO_URI = process.env.MONGO_URI;

const JWT_SECRET = process.env.JWT_SECRET;

const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1d";

const ALPHA_VANTAGE_API_KEY =
  process.env.ALPHA_VANTAGE_API_KEY;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is missing from environment variables");
}

module.exports = {  //This allows other files to import these values without reading .env themselves.
  PORT,
  NODE_ENV,
  APP_NAME,
  MONGO_URI,
  JWT_SECRET,
  JWT_EXPIRES_IN,
  ALPHA_VANTAGE_API_KEY
};

