const authService = require("../services/auth.service");
const { sendSuccess } = require("../utils/response");

async function register(req, res) {
  const data = await authService.registerUser(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: "User registered successfully",
    data,
  });
}

async function login(req, res) {
  const data = await authService.loginUser(req.body);
  return sendSuccess(res, {
    message: "Login successful",
    data,
  });
}

module.exports = {
  register,
  login,
};
