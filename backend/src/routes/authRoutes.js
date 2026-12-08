
const express = require("express");

const catchAsync = require("../utils/catchAsync");
const validateRequest = require("../middleware/validateRequest");
const authRateLimiter = require("../middleware/authRateLimiter");

const {
  register,
  login,
  getMe,
} = require("../controllers/authController");

const {
  registerValidator,
  loginValidator,
} = require("../validators/authValidators");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Register a new user
router.post(
  "/register",
  authRateLimiter,
  registerValidator,
  validateRequest,
  catchAsync(register)
);

// Login an existing user
router.post(
  "/login",
  authRateLimiter,
  loginValidator,
  validateRequest,
  catchAsync(login)
);

// Get currently logged-in user
router.get(
  "/me",
  protect,
  catchAsync(getMe)
);

module.exports = router;
