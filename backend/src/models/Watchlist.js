const mongoose = require("mongoose");

const watchlistSchema = new mongoose.Schema(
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
    }
  },
  {
    timestamps: true
  }
);

// A user cannot add the same stock twice.
watchlistSchema.index(
  { user: 1, stock: 1 },
  { unique: true }
);

const Watchlist =
  mongoose.models.Watchlist ||
  mongoose.model("Watchlist", watchlistSchema);

module.exports = Watchlist;