
const authService = require("../services/authService");

// Register user
const register = async (req, res) => {
  const user = await authService.registerUser(req.body);

  res.status(201).json({
    status: "success",
    message: "User registered successfully",
    data: {
      user
    }
  });
};

// Login user
const login = async (req, res) => {
  const { email, password } = req.body;

  const result = await authService.loginUser(
    email,
    password
  );

  res.status(200).json({
    status: "success",
    message: "Login successful",
    data: result
  });
};

// Get currently logged-in user
const getMe = async (req, res) => {
  const user = req.user;

  res.status(200).json({
    status: "success",
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        active: user.active,
        createdAt: user.createdAt
      }
    }
  });
};

module.exports = {
  register,
  login,
  getMe
};
