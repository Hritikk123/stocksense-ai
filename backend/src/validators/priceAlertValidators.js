
const { body, param } = require("express-validator");

exports.createPriceAlertValidator = [
  body("symbol")
    .trim()
    .notEmpty()
    .withMessage("Stock symbol is required.")
    .isLength({ max: 20 })
    .withMessage("Stock symbol is too long."),

  body("targetPrice")
    .notEmpty()
    .withMessage("Target price is required.")
    .isFloat({ gt: 0 })
    .withMessage("Target price must be greater than zero.")
    .toFloat(),

  body("condition")
    .notEmpty()
    .withMessage("Alert condition is required.")
    .isIn(["above", "below"])
    .withMessage("Condition must be above or below."),
];

exports.updatePriceAlertValidator = [
  param("alertId")
    .isMongoId()
    .withMessage("Invalid alert ID."),

  body("targetPrice")
    .optional()
    .isFloat({ gt: 0 })
    .withMessage("Target price must be greater than zero.")
    .toFloat(),

  body("condition")
    .optional()
    .isIn(["above", "below"])
    .withMessage("Condition must be above or below."),

  body().custom((value) => {
    if (
      value.targetPrice === undefined &&
      value.condition === undefined
    ) {
      throw new Error("Provide at least one field to update.");
    }

    return true;
  }),
];

exports.alertIdValidator = [
  param("alertId")
    .isMongoId()
    .withMessage("Invalid alert ID."),
];
