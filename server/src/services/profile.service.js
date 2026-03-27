const bcrypt = require("bcryptjs");

const User = require("../models/User");
const AppError = require("../utils/app-error");
const { serializeUser } = require("./auth.service");

async function getProfile(userId) {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  return serializeUser(user);
}

async function updateProfile(userId, payload) {
  const user = await User.findById(userId).select("+passwordHash");

  if (!user) {
    throw new AppError("User not found", 404);
  }

  if (payload.name) {
    user.name = payload.name;
  }

  if (payload.password) {
    user.passwordHash = await bcrypt.hash(payload.password, 12);
  }

  await user.save();

  return serializeUser(user);
}

module.exports = {
  getProfile,
  updateProfile,
};
