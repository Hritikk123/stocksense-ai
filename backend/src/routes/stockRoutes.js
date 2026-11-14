const express = require("express");

const router = express.Router();

const stocks = [
  {
    symbol: "RELIANCE",
    companyName: "Reliance Industries",
    price: 1450
  },
  {
    symbol: "TCS",
    companyName: "Tata Consultancy Services",
    price: 3200
  },
  {
    symbol: "INFY",
    companyName: "Infosys",
    price: 1500
  }
];

// Get all stocks
router.get("/", (req, res) => {
  res.status(200).json({
    status: "success",
    results: stocks.length,
    data: stocks
  });
});

// Get stock by symbol
router.get("/:symbol", (req, res) => {
  const stock = stocks.find(
    (item) => item.symbol === req.params.symbol.toUpperCase()
  );

  if (!stock) {
    return res.status(404).json({
      status: "error",
      message: "Stock not found"
    });
  }

  res.status(200).json({
    status: "success",
    data: stock
  });
});

module.exports = router;