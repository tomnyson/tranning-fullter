const User = require("../models/User");
const AppError = require("../utils/app-error");
const { verifyToken } = require("../utils/jwt");

async function authMiddleware(req, res, next) {
  try {
    const authorization = req.headers.authorization || "";

    if (!authorization.startsWith("Bearer ")) {
      throw new AppError("Authorization token is required", 401);
    }

    const token = authorization.slice(7).trim();
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.sub).select("_id name email role");

    if (!user) {
      throw new AppError("User not found", 401);
    }

    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (error) {
    next(error.name === "JsonWebTokenError" || error.name === "TokenExpiredError"
      ? new AppError("Invalid or expired token", 401)
      : error);
  }
}

module.exports = authMiddleware;
