
const express = require("express");

const catchAsync = require("../utils/catchAsync");
const validateRequest = require("../middleware/validateRequest");

const {
  register,
  login
} = require("../controllers/authController");

const {
  registerValidator,
  loginValidator
} = require("../validators/authValidators");

const router = express.Router();

// Register
router.post(
  "/register",
  registerValidator,
  validateRequest,
  catchAsync(register)
);

// Login
router.post(
  "/login",
  loginValidator,
  validateRequest,
  catchAsync(login)
);

module.exports = router;
