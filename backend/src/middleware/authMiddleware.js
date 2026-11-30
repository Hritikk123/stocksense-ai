
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");

const { JWT_SECRET } = require("../config/env");

// Protect routes: only authenticated users can continue
const protect = catchAsync(async (req, res, next) => {
  // 1. Read the Authorization header
  const authHeader = req.headers.authorization;

  // 2. Check that the header contains a Bearer token
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new AppError(
      "You are not logged in. Please provide a token.",
      401
    );
  }

  // 3. Extract the token
  const token = authHeader.split(" ")[1];

  if (!token) {
    throw new AppError("Invalid authorization header", 401);
  }

  // 4. Verify the token's signature and expiration
  let decodedToken;

  try {
    decodedToken = jwt.verify(token, JWT_SECRET);
  } catch (error) {
    throw new AppError("Invalid or expired token. Please log in again.", 401);
  }

  // 5. Find the user whose ID is stored in the token
  const currentUser = await User.findById(decodedToken.sub);

  if (!currentUser) {
    throw new AppError(
      "The user belonging to this token no longer exists.",
      401
    );
  }

  // 6. Check whether the account is still active
  if (!currentUser.active) {
    throw new AppError("Your account is inactive.", 403);
  }

  // 7. Make the authenticated user available to later middleware/controllers
  req.user = currentUser;

  next();
});

module.exports = {
  protect
};
