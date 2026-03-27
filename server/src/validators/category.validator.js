const { body, param } = require("express-validator");

const createCategoryValidator = [
  body("name").trim().notEmpty().withMessage("Name is required").isLength({ max: 100 }),
  body("type")
    .notEmpty()
    .withMessage("Type is required")
    .isIn(["income", "expense"])
    .withMessage("Type must be income or expense"),
];

const categoryIdValidator = [
  param("id").isMongoId().withMessage("Category id is invalid"),
];

module.exports = {
  createCategoryValidator,
  categoryIdValidator,
};
