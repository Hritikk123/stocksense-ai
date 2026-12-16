
const mongoose = require("mongoose");

const predictionHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    symbol: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    providerSymbol: {
      type: String,
      trim: true,
      uppercase: true,
    },

    modelName: {
      type: String,
      required: true,
      default: "Linear Regression",
    },

    latestPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    predictedNextClose: {
      type: Number,
      required: true,
      min: 0,
    },

    predictedChange: {
      type: Number,
      required: true,
    },

    predictedChangePercent: {
      type: Number,
      required: true,
    },

    latestDataDate: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Fetch a user's prediction history, newest first.
predictionHistorySchema.index({
  user: 1,
  createdAt: -1,
});

// Filter a user's prediction history by stock symbol.
predictionHistorySchema.index({
  user: 1,
  symbol: 1,
  createdAt: -1,
});

const PredictionHistory =
  mongoose.models.PredictionHistory ||
  mongoose.model("PredictionHistory", predictionHistorySchema);

module.exports = PredictionHistory;
