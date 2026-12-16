
const mongoose = require("mongoose");
const PredictionHistory = require("../models/PredictionHistory");

// Get prediction history for the logged-in user.
async function getPredictionHistory(req, res, next) {
  try {
    const filter = {
      user: req.user._id,
    };

    // Optional stock symbol filter.
    if (req.query.symbol) {
      const symbol = req.query.symbol.trim().toUpperCase();

      if (!/^[A-Z0-9.-]{1,15}$/.test(symbol)) {
        return res.status(400).json({
          status: "fail",
          message: "Invalid stock symbol.",
        });
      }

      filter.symbol = symbol;
    }

    // Limit the number of records returned.
    const requestedLimit = Number(req.query.limit) || 50;
    const limit = Math.min(Math.max(requestedLimit, 1), 100);

    const history = await PredictionHistory.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return res.status(200).json({
      status: "success",
      message: "Prediction history retrieved successfully",
      results: history.length,
      data: {
        history,
      },
    });
  } catch (error) {
    next(error);
  }
}

// Delete one prediction belonging to the logged-in user.
async function deletePredictionHistory(req, res, next) {
  try {
    const { historyId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(historyId)) {
      return res.status(400).json({
        status: "fail",
        message: "Invalid prediction history ID.",
      });
    }

    const deletedPrediction =
      await PredictionHistory.findOneAndDelete({
        _id: historyId,
        user: req.user._id,
      });

    if (!deletedPrediction) {
      return res.status(404).json({
        status: "fail",
        message: "Prediction history not found.",
      });
    }

    return res.status(200).json({
      status: "success",
      message: "Prediction history deleted successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getPredictionHistory,
  deletePredictionHistory,
};
