const mongoose = require("mongoose"); //import mongoose 

const stockSchema = new mongoose.Schema(
  {
    symbol: {    //schemas
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true
    },

    companyName: {
      type: String,
      required: true,
      trim: true
    },

    price: {
      type: Number,
      required: true,
      min: 0
    },

    currency: {
      type: String,
      default: "INR"
    },

    sector: {
      type: String,
      default: "Unknown"
    }
  },
  {
    timestamps: true
  }
);

const Stock =
  mongoose.models.Stock ||
  mongoose.model("Stock", stockSchema);

module.exports = Stock;