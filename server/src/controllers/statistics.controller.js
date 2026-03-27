const transactionService = require("../services/transaction.service");
const { sendSuccess } = require("../utils/response");

async function getSummary(req, res) {
  const summary = await transactionService.getSummary(req.user.id);
  return sendSuccess(res, {
    message: "Summary fetched successfully",
    data: summary,
  });
}

async function getMonthlyStatistics(req, res) {
  const statistics = await transactionService.getMonthlyStatistics(req.user.id, req.query.year);
  return sendSuccess(res, {
    message: "Monthly statistics fetched successfully",
    data: statistics,
  });
}

module.exports = {
  getSummary,
  getMonthlyStatistics,
};
