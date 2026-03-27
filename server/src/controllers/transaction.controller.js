const transactionService = require("../services/transaction.service");
const { sendSuccess } = require("../utils/response");

async function createTransaction(req, res) {
  const transaction = await transactionService.createTransaction(req.user.id, req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: "Transaction created successfully",
    data: transaction,
  });
}

async function getTransactions(req, res) {
  const result = await transactionService.listTransactions(req.user.id, req.query);
  return sendSuccess(res, {
    message: "Transactions fetched successfully",
    data: result.items,
    meta: result.meta,
  });
}

async function getTransaction(req, res) {
  const transaction = await transactionService.getTransactionById(req.user.id, req.params.id);
  return sendSuccess(res, {
    message: "Transaction fetched successfully",
    data: transaction,
  });
}

async function updateTransaction(req, res) {
  const transaction = await transactionService.updateTransaction(
    req.user.id,
    req.params.id,
    req.body
  );

  return sendSuccess(res, {
    message: "Transaction updated successfully",
    data: transaction,
  });
}

async function deleteTransaction(req, res) {
  await transactionService.deleteTransaction(req.user.id, req.params.id);
  return sendSuccess(res, {
    message: "Transaction deleted successfully",
    data: null,
  });
}

module.exports = {
  createTransaction,
  getTransactions,
  getTransaction,
  updateTransaction,
  deleteTransaction,
};
