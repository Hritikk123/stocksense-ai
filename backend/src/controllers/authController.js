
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

module.exports = {
  register,
  login
};
