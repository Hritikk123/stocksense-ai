
const express = require("express");

const mlController = require("../controllers/mlController");

const router = express.Router();

router.post(
  "/portfolio-analysis",
  mlController.analysePortfolio
);

module.exports = router;
