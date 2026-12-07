const mongoose = require("mongoose");

const portfolioHoldingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    stock: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Stock",
      required: true
    },

    quantity: {
      type: Number,
      required: true,
      min: [0.000001, "Quantity must be greater than zero"]
    },

    averageBuyPrice: {
      type: Number,
      required: true,
      min: [0.01, "Purchase price must be greater than zero"]
    }
  },
  {
    timestamps: true
  }
);

// A user has one holding record per stock.
portfolioHoldingSchema.index(
  { user: 1, stock: 1 },
  { unique: true }
);

const PortfolioHolding =
  mongoose.models.PortfolioHolding ||
  mongoose.model("PortfolioHolding", portfolioHoldingSchema);

module.exports = PortfolioHolding;