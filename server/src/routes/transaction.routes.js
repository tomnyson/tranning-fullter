const express = require("express");

const transactionController = require("../controllers/transaction.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const validateMiddleware = require("../middlewares/validate.middleware");
const asyncHandler = require("../utils/async-handler");
const {
  createTransactionValidator,
  updateTransactionValidator,
  transactionIdValidator,
  listTransactionsValidator,
} = require("../validators/transaction.validator");

const router = express.Router();

router.use(authMiddleware);

router.post("/", createTransactionValidator, validateMiddleware, asyncHandler(transactionController.createTransaction));
router.get("/", listTransactionsValidator, validateMiddleware, asyncHandler(transactionController.getTransactions));
router.get("/:id", transactionIdValidator, validateMiddleware, asyncHandler(transactionController.getTransaction));
router.put("/:id", updateTransactionValidator, validateMiddleware, asyncHandler(transactionController.updateTransaction));
router.delete("/:id", transactionIdValidator, validateMiddleware, asyncHandler(transactionController.deleteTransaction));

module.exports = router;
