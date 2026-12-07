const watchlistService = require("../services/watchlistService");

const getWatchlist = async (req, res) => {
  const watchlist = await watchlistService.getWatchlist(
    req.user._id
  );

  res.status(200).json({
    status: "success",
    results: watchlist.length,
    data: {
      watchlist
    }
  });
};

const addToWatchlist = async (req, res) => {
  const watchlistItem = await watchlistService.addToWatchlist(
    req.user._id,
    req.params.symbol
  );

  res.status(201).json({
    status: "success",
    data: {
      watchlistItem
    }
  });
};

const removeFromWatchlist = async (req, res) => {
  await watchlistService.removeFromWatchlist(
    req.user._id,
    req.params.symbol
  );

  res.status(204).send();
};

module.exports = {
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist
};