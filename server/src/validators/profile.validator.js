const { body } = require("express-validator");

const updateProfileValidator = [
  body("name").optional().trim().notEmpty().withMessage("Name cannot be empty").isLength({ max: 100 }),
  body("password")
    .optional()
    .isLength({ min: 6, max: 64 })
    .withMessage("Password must be between 6 and 64 characters"),
  body().custom((value, { req }) => {
    if (!req.body.name && !req.body.password) {
      throw new Error("At least one field must be provided");
    }

    return true;
  }),
];

module.exports = {
  updateProfileValidator,
};
