const { body, param } = require("express-validator");

const portfolioSymbolValidator = [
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

const addHoldingValidator = [
  body()
    .isObject()
    .withMessage("Request body must be an object"),

  body("symbol")
    .isString()
    .withMessage("Symbol must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Stock symbol is required")
    .isLength({ max: 10 })
    .withMessage("Stock symbol cannot exceed 10 characters"),

  body("quantity")
    .isFloat({ gt: 0 })
    .withMessage("Quantity must be greater than zero"),

  body("averageBuyPrice")
    .isFloat({ gt: 0 })
    .withMessage("Average purchase price must be greater than zero"),

  body()
    .custom((value) => {
      const allowedFields = [
        "symbol",
        "quantity",
        "averageBuyPrice"
      ];

      return Object.keys(value).every((field) =>
        allowedFields.includes(field)
      );
    })
    .withMessage("Request contains invalid fields")
];

const updateHoldingValidator = [
  body()
    .isObject()
    .withMessage("Request body must be an object"),

  body()
    .custom((value) => {
      if (
        !value ||
        typeof value !== "object" ||
        Array.isArray(value)
      ) {
        return false;
      }

      const allowedFields = [
        "quantity",
        "averageBuyPrice"
      ];

      const providedFields = Object.keys(value);

      return (
        providedFields.length > 0 &&
        providedFields.every((field) =>
          allowedFields.includes(field)
        )
      );
    })
    .withMessage("Provide at least one valid field to update"),

  body("quantity")
    .optional()
    .isFloat({ gt: 0 })
    .withMessage("Quantity must be greater than zero"),

  body("averageBuyPrice")
    .optional()
    .isFloat({ gt: 0 })
    .withMessage("Average purchase price must be greater than zero")
];

module.exports = {
  portfolioSymbolValidator,
  addHoldingValidator,
  updateHoldingValidator
};