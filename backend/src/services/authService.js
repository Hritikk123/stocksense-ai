
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const AppError = require("../utils/AppError");

const {
  JWT_SECRET,
  JWT_EXPIRES_IN
} = require("../config/env");

// Register a new user
const registerUser = async (userData) => {
  const { name, email, password } = userData;

  // Check whether email already exists
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new AppError("Email is already registered", 409);
  }

  // Hash password before saving
  const hashedPassword = await bcrypt.hash(password, 12);

  try {
    // Create user without accepting role from request
    const user = await User.create({
      name,
      email,
      password: hashedPassword
    });

    return {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    };
  } catch (error) {
    // Handle duplicate email race condition
    if (error.code === 11000) {
      throw new AppError("Email is already registered", 409);
    }

    throw error;
  }
};

// Login an existing user
const loginUser = async (email, password) => {
  // Password is excluded by default in the User schema.
  // Explicitly select it for password comparison.
  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  // Check whether the account is active
  if (!user.active) {
    throw new AppError("Your account is inactive", 403);
  }

  // Compare submitted password with stored hash
  const isPasswordCorrect = await bcrypt.compare(
    password,
    user.password
  );

  if (!isPasswordCorrect) {
    throw new AppError("Invalid email or password", 401);
  }

  // Generate JWT token
  const token = jwt.sign(
    {
      sub: user._id.toString()
    },
    JWT_SECRET,
    {
      expiresIn: JWT_EXPIRES_IN
    }
  );

  return {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  };
};

module.exports = {
  registerUser,
  loginUser
};
