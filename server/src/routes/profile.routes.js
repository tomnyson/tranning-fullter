const express = require("express");

const profileController = require("../controllers/profile.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const validateMiddleware = require("../middlewares/validate.middleware");
const asyncHandler = require("../utils/async-handler");
const { updateProfileValidator } = require("../validators/profile.validator");

const router = express.Router();

router.use(authMiddleware);

router.get("/", asyncHandler(profileController.getProfile));
router.put("/", updateProfileValidator, validateMiddleware, asyncHandler(profileController.updateProfile));

module.exports = router;
