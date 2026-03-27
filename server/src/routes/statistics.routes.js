const express = require("express");

const statisticsController = require("../controllers/statistics.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const validateMiddleware = require("../middlewares/validate.middleware");
const asyncHandler = require("../utils/async-handler");
const { monthlyStatisticsValidator } = require("../validators/transaction.validator");

const router = express.Router();

router.use(authMiddleware);

router.get("/summary", asyncHandler(statisticsController.getSummary));
router.get(
  "/statistics/monthly",
  monthlyStatisticsValidator,
  validateMiddleware,
  asyncHandler(statisticsController.getMonthlyStatistics)
);

module.exports = router;
