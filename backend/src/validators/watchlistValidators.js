const { param } = require("express-validator");

const watchlistSymbolValidator = [
  param("symbol")
    .isString()
    .withMessage("Stock symbol must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Stock symbol is required")
    .isLength({ max: 10 })
    .withMessage("Stock symbol cannot exceed 10 characters")
];

module.exports = {
  watchlistSymbolValidator
};