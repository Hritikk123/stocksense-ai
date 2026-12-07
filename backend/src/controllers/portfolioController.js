const portfolioService = require("../services/portfolioService");

const getPortfolio = async (req, res) => {
  const portfolio = await portfolioService.getPortfolio(
    req.user._id
  );

  res.status(200).json({
    status: "success",
    data: {
      portfolio
    }
  });
};

const addHolding = async (req, res) => {
  const holding = await portfolioService.addHolding(
    req.user._id,
    req.body
  );

  res.status(201).json({
    status: "success",
    data: {
      holding
    }
  });
};

const updateHolding = async (req, res) => {
  const holding = await portfolioService.updateHolding(
    req.user._id,
    req.params.symbol,
    req.body
  );

  res.status(200).json({
    status: "success",
    data: {
      holding
    }
  });
};

const removeHolding = async (req, res) => {
  await portfolioService.removeHolding(
    req.user._id,
    req.params.symbol
  );

  res.status(204).send();
};

module.exports = {
  getPortfolio,
  addHolding,
  updateHolding,
  removeHolding
};