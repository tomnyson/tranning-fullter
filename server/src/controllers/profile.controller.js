const profileService = require("../services/profile.service");
const { sendSuccess } = require("../utils/response");

async function getProfile(req, res) {
  const profile = await profileService.getProfile(req.user.id);
  return sendSuccess(res, {
    message: "Profile fetched successfully",
    data: profile,
  });
}

async function updateProfile(req, res) {
  const profile = await profileService.updateProfile(req.user.id, req.body);
  return sendSuccess(res, {
    message: "Profile updated successfully",
    data: profile,
  });
}

module.exports = {
  getProfile,
  updateProfile,
};
