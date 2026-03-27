const express = require("express");

const categoryController = require("../controllers/category.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const validateMiddleware = require("../middlewares/validate.middleware");
const asyncHandler = require("../utils/async-handler");
const {
  createCategoryValidator,
  categoryIdValidator,
} = require("../validators/category.validator");

const router = express.Router();

router.use(authMiddleware);

router.get("/", asyncHandler(categoryController.getCategories));
router.post("/", createCategoryValidator, validateMiddleware, asyncHandler(categoryController.createCategory));
router.delete(
  "/:id",
  categoryIdValidator,
  validateMiddleware,
  asyncHandler(categoryController.deleteCategory)
);

module.exports = router;
