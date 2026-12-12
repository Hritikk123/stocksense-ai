
const mlService = require("../services/mlService");

const analysePortfolio = async (req, res, next) => {
  try {
    const { symbol, price, quantity } = req.body;

    // Basic request validation
    if (
      typeof symbol !== "string" ||
      !symbol.trim() ||
      typeof price !== "number" ||
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isInteger(quantity) ||
      quantity <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid symbol, price and quantity",
      });
    }

    const result = await mlService.analysePortfolio({
      symbol: symbol.trim().toUpperCase(),
      price,
      quantity,
    });

    return res.status(200).json({
      success: true,
      message: "Portfolio analysis completed",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  analysePortfolio,
};
