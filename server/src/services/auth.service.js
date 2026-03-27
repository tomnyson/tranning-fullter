const bcrypt = require("bcryptjs");

const User = require("../models/User");
const AppError = require("../utils/app-error");
const { signToken } = require("../utils/jwt");

function serializeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

async function registerUser(payload) {
  const email = payload.email.toLowerCase();
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new AppError("Email is already in use", 409);
  }

  const passwordHash = await bcrypt.hash(payload.password, 12);
  const user = await User.create({
    name: payload.name,
    email,
    passwordHash,
  });

  return {
    token: signToken(user),
    user: serializeUser(user),
  };
}

async function loginUser(payload) {
  const email = payload.email.toLowerCase();
  const user = await User.findOne({ email }).select("+passwordHash");

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const passwordMatches = await bcrypt.compare(payload.password, user.passwordHash);

  if (!passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }

  return {
    token: signToken(user),
    user: serializeUser(user),
  };
}

module.exports = {
  registerUser,
  loginUser,
  serializeUser,
};
