
const { body } = require("express-validator");

// Registration validation
const registerValidator = [
  body()
    .isObject()
    .withMessage("Request body must be an object"),

  body("name")
    .isString()
    .withMessage("Name must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ max: 100 })
    .withMessage("Name cannot exceed 100 characters"),

  body("email")
    .isString()
    .withMessage("Email must be a string")
    .bail()
    .trim()
    .isEmail()
    .withMessage("Please provide a valid email address")
    .normalizeEmail(),

  body("password")
    .isString()
    .withMessage("Password must be a string")
    .bail()
    .isLength({ min: 8 })
    .withMessage("Password must contain at least 8 characters")
    .custom((value) => {
      return Buffer.byteLength(value, "utf8") <= 72;
    })
    .withMessage("Password cannot exceed 72 bytes")
];

// Login validation
const loginValidator = [
  body()
    .isObject()
    .withMessage("Request body must be an object"),

  body("email")
    .isString()
    .withMessage("Email must be a string")
    .bail()
    .trim()
    .isEmail()
    .withMessage("Please provide a valid email address")
    .normalizeEmail(),

  body("password")
    .isString()
    .withMessage("Password must be a string")
    .bail()
    .notEmpty()
    .withMessage("Password is required")
    .custom((value) => {
      return Buffer.byteLength(value, "utf8") <= 72;
    })
    .withMessage("Invalid password")
];

module.exports = {
  registerValidator,
  loginValidator
};
