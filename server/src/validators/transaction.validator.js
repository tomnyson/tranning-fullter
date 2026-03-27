const { body, param, query } = require("express-validator");

const baseTransactionRules = [
  body("title").trim().notEmpty().withMessage("Title is required").isLength({ max: 100 }),
  body("amount")
    .notEmpty()
    .withMessage("Amount is required")
    .isFloat({ gt: 0 })
    .withMessage("Amount must be greater than 0")
    .toFloat(),
  body("type")
    .notEmpty()
    .withMessage("Type is required")
    .isIn(["income", "expense"])
    .withMessage("Type must be income or expense"),
  body("category").notEmpty().withMessage("Category is required").isMongoId().withMessage("Category is invalid"),
  body("date").notEmpty().withMessage("Date is required").isISO8601().withMessage("Date must be a valid ISO date"),
  body("note").optional().isString().withMessage("Note must be a string"),
];

const createTransactionValidator = baseTransactionRules;

const updateTransactionValidator = [
  param("id").isMongoId().withMessage("Transaction id is invalid"),
  body("title").optional().trim().notEmpty().withMessage("Title cannot be empty").isLength({ max: 100 }),
  body("amount").optional().isFloat({ gt: 0 }).withMessage("Amount must be greater than 0").toFloat(),
  body("type")
    .optional()
    .isIn(["income", "expense"])
    .withMessage("Type must be income or expense"),
  body("category").optional().isMongoId().withMessage("Category is invalid"),
  body("date").optional().isISO8601().withMessage("Date must be a valid ISO date"),
  body("note").optional().isString().withMessage("Note must be a string"),
  body().custom((value, { req }) => {
    if (Object.keys(req.body).length === 0) {
      throw new Error("At least one field must be provided");
    }

    return true;
  }),
];

const transactionIdValidator = [
  param("id").isMongoId().withMessage("Transaction id is invalid"),
];

const listTransactionsValidator = [
  query("page").optional().isInt({ min: 1 }).withMessage("Page must be a positive integer").toInt(),
  query("limit").optional().isInt({ min: 1, max: 100 }).withMessage("Limit must be between 1 and 100").toInt(),
  query("type").optional().isIn(["income", "expense"]).withMessage("Type must be income or expense"),
  query("category").optional().isMongoId().withMessage("Category must be a valid id"),
  query("from").optional().isISO8601().withMessage("From must be a valid ISO date"),
  query("to").optional().isISO8601().withMessage("To must be a valid ISO date"),
  query("search").optional().isString().withMessage("Search must be a string"),
];

const monthlyStatisticsValidator = [
  query("year").optional().isInt({ min: 1970, max: 9999 }).withMessage("Year must be a valid 4-digit year"),
];

module.exports = {
  createTransactionValidator,
  updateTransactionValidator,
  transactionIdValidator,
  listTransactionsValidator,
  monthlyStatisticsValidator,
};
