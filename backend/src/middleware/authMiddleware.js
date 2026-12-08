
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");

const { JWT_SECRET } = require("../config/env");

// Authentication: verify that the user is logged in
const protect = catchAsync(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new AppError(
      "You are not logged in. Please provide a token.",
      401
    );
  }

  const token = authHeader.slice(7).trim();

  if (!token) {
    throw new AppError("Invalid authorization header.", 401);
  }

  let decodedToken;

  try {
    decodedToken = jwt.verify(token, JWT_SECRET, {
      algorithms: ["HS256"],
    });
  } catch (error) {
    throw new AppError(
      "Invalid or expired token. Please log in again.",
      401
    );
  }

  if (
    !decodedToken ||
    typeof decodedToken.sub !== "string" ||
    !decodedToken.sub
  ) {
    throw new AppError("Invalid authentication token.", 401);
  }

  const currentUser = await User.findById(decodedToken.sub);

  if (!currentUser) {
    throw new AppError(
      "The user belonging to this token no longer exists.",
      401
    );
  }

  if (!currentUser.active) {
    throw new AppError("Your account is inactive.", 403);
  }

  req.user = currentUser;

  next();
});

// Authorization: check whether the user has the required role
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(
          "You do not have permission to perform this action.",
          403
        )
      );
    }

    next();
  };
};

module.exports = {
  protect,
  restrictTo,
};
