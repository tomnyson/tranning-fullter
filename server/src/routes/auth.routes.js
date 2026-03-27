const express = require("express");

const authController = require("../controllers/auth.controller");
const asyncHandler = require("../utils/async-handler");
const validateMiddleware = require("../middlewares/validate.middleware");
const { registerValidator, loginValidator } = require("../validators/auth.validator");

const router = express.Router();

router.post("/register", registerValidator, validateMiddleware, asyncHandler(authController.register));
router.post("/login", loginValidator, validateMiddleware, asyncHandler(authController.login));

module.exports = router;
