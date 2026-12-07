
const mongoose = require("mongoose");

const priceAlertSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    stock: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Stock",
      required: true,
    },

    targetPrice: {
      type: Number,
      required: [true, "Target price is required"],
      min: [0.01, "Target price must be greater than zero"],
    },

    condition: {
      type: String,
      enum: ["above", "below"],
      required: [true, "Alert condition is required"],
    },

    status: {
      type: String,
      enum: ["active", "triggered"],
      default: "active",
    },

    triggeredAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

priceAlertSchema.index({ user: 1, status: 1 });
priceAlertSchema.index({ stock: 1, status: 1 });

const PriceAlert =
  mongoose.models.PriceAlert ||
  mongoose.model("PriceAlert", priceAlertSchema);

module.exports = PriceAlert;
