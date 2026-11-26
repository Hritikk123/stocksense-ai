
const { body, param, query } = require("express-validator");

// Validate stock creation (POST)
const createStockValidator = [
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
    .withMessage("Symbol cannot exceed 10 characters"),

  body("companyName")
    .isString()
    .withMessage("Company name must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Company name is required"),

  body("price")
    .custom((value) =>
      typeof value === "number" &&
      Number.isFinite(value) &&
      value > 0
    )
    .withMessage("Price must be a positive number"),

  body("currency")
    .optional()
    .isString()
    .withMessage("Currency must be a string")
    .bail()
    .trim()
    .isLength({ min: 3, max: 3 })
    .withMessage("Currency must contain exactly 3 characters"),

  body("sector")
    .optional()
    .isString()
    .withMessage("Sector must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Sector cannot be empty")
];

// Validate stock symbol in URL
const stockSymbolValidator = [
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

// Validate complete stock update (PUT)
const updateStockValidator = [
  body()
    .isObject()
    .withMessage("Request body must be an object"),

  body()
    .custom((value) => {
      const allowedFields = [
        "companyName",
        "price",
        "currency",
        "sector"
      ];

      return (
        Object.keys(value).length > 0 &&
        Object.keys(value).every((field) =>
          allowedFields.includes(field)
        )
      );
    })
    .withMessage("Request contains invalid or missing fields"),

  body("companyName")
    .isString()
    .withMessage("Company name must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Company name is required"),

  body("price")
    .custom((value) =>
      typeof value === "number" &&
      Number.isFinite(value) &&
      value > 0
    )
    .withMessage("Price must be a positive number"),

  body("currency")
    .optional()
    .isString()
    .withMessage("Currency must be a string")
    .bail()
    .trim()
    .isLength({ min: 3, max: 3 })
    .withMessage("Currency must contain exactly 3 characters"),

  body("sector")
    .optional()
    .isString()
    .withMessage("Sector must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Sector cannot be empty")
];

// Validate partial stock update (PATCH)
const patchStockValidator = [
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
        "companyName",
        "price",
        "currency",
        "sector"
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

  body("companyName")
    .optional()
    .isString()
    .withMessage("Company name must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Company name cannot be empty"),

  body("price")
    .optional()
    .custom((value) =>
      typeof value === "number" &&
      Number.isFinite(value) &&
      value > 0
    )
    .withMessage("Price must be a positive number"),

  body("currency")
    .optional()
    .isString()
    .withMessage("Currency must be a string")
    .bail()
    .trim()
    .isLength({ min: 3, max: 3 })
    .withMessage("Currency must contain exactly 3 characters"),

  body("sector")
    .optional()
    .isString()
    .withMessage("Sector must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Sector cannot be empty")
];

// Validate stock search query
const searchStocksValidator = [
  query("search")
    .optional()
    .isString()
    .withMessage("Search must be a string")
    .bail()
    .custom((value) => {
      const trimmedValue = value.trim();

      return (
        trimmedValue.length >= 1 &&
        trimmedValue.length <= 30
      );
    })
    .withMessage("Search must be between 1 and 30 characters")
];

module.exports = {
  createStockValidator,
  stockSymbolValidator,
  updateStockValidator,
  patchStockValidator,
  searchStocksValidator
};
