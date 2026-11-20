
require("dotenv").config(); //This reads your .env file and loads its values into process.env.

const PORT = Number(process.env.PORT) || 3000; //Environment variables are read as strings. Number() converts the port into a number.

const NODE_ENV = process.env.NODE_ENV || "development"; //This tells your application which environment it's running in.

const APP_NAME = process.env.APP_NAME || "StockSense AI";

const MONGO_URI = process.env.MONGO_URI;

module.exports = {  //This allows other files to import these values without reading .env themselves.
  PORT,
  NODE_ENV,
  APP_NAME,
  MONGO_URI
};
