const Transaction = require("../models/Transaction");
const AppError = require("../utils/app-error");
const { findOwnedCategory, serializeCategory } = require("./category.service");

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function serializeTransaction(transaction) {
  const category = transaction.category && transaction.category._id
    ? serializeCategory(transaction.category)
    : undefined;

  return {
    id: transaction._id.toString(),
    title: transaction.title,
    amount: transaction.amount,
    type: transaction.type,
    category: category || transaction.category?.toString(),
    user: transaction.user.toString(),
    date: transaction.date,
    note: transaction.note,
    createdAt: transaction.createdAt,
    updatedAt: transaction.updatedAt,
  };
}

async function validateCategoryAndType(userId, categoryId, type) {
  const category = await findOwnedCategory(userId, categoryId);

  if (category.type !== type) {
    throw new AppError("Transaction type must match category type", 400);
  }

  return category;
}

async function createTransaction(userId, payload) {
  await validateCategoryAndType(userId, payload.category, payload.type);

  const transaction = await Transaction.create({
    title: payload.title,
    amount: payload.amount,
    type: payload.type,
    category: payload.category,
    user: userId,
    date: payload.date,
    note: payload.note || "",
  });

  await transaction.populate("category");

  return serializeTransaction(transaction);
}

async function listTransactions(userId, query) {
  const page = Number(query.page || 1);
  const limit = Math.min(Number(query.limit || 10), 100);
  const filter = { user: userId };

  if (query.type) {
    filter.type = query.type;
  }

  if (query.category) {
    filter.category = query.category;
  }

  if (query.from || query.to) {
    filter.date = {};

    if (query.from) {
      filter.date.$gte = new Date(query.from);
    }

    if (query.to) {
      filter.date.$lte = new Date(query.to);
    }
  }

  if (query.search) {
    const pattern = new RegExp(escapeRegex(query.search), "i");
    filter.$or = [{ title: pattern }, { note: pattern }];
  }

  const [transactions, total] = await Promise.all([
    Transaction.find(filter)
      .populate("category")
      .sort({ date: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Transaction.countDocuments(filter),
  ]);

  return {
    items: transactions.map(serializeTransaction),
    meta: {
      page,
      limit,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / limit),
    },
  };
}

async function getTransactionById(userId, transactionId) {
  const transaction = await Transaction.findOne({
    _id: transactionId,
    user: userId,
  }).populate("category");

  if (!transaction) {
    throw new AppError("Transaction not found", 404);
  }

  return serializeTransaction(transaction);
}

async function updateTransaction(userId, transactionId, payload) {
  const transaction = await Transaction.findOne({
    _id: transactionId,
    user: userId,
  }).populate("category");

  if (!transaction) {
    throw new AppError("Transaction not found", 404);
  }

  const nextType = payload.type || transaction.type;
  const nextCategoryId = payload.category || transaction.category._id.toString();

  await validateCategoryAndType(userId, nextCategoryId, nextType);

  if (payload.title) {
    transaction.title = payload.title;
  }

  if (payload.amount) {
    transaction.amount = payload.amount;
  }

  if (payload.type) {
    transaction.type = payload.type;
  }

  if (payload.category) {
    transaction.category = payload.category;
  }

  if (payload.date) {
    transaction.date = payload.date;
  }

  if (typeof payload.note === "string") {
    transaction.note = payload.note;
  }

  await transaction.save();
  await transaction.populate("category");

  return serializeTransaction(transaction);
}

async function deleteTransaction(userId, transactionId) {
  const transaction = await Transaction.findOne({
    _id: transactionId,
    user: userId,
  });

  if (!transaction) {
    throw new AppError("Transaction not found", 404);
  }

  await transaction.deleteOne();
}

async function getSummary(userId) {
  const result = await Transaction.aggregate([
    {
      $match: {
        user: transactionUserId(userId),
      },
    },
    {
      $group: {
        _id: "$type",
        total: { $sum: "$amount" },
      },
    },
  ]);

  const totalIncome = result.find((item) => item._id === "income")?.total || 0;
  const totalExpense = result.find((item) => item._id === "expense")?.total || 0;

  return {
    totalIncome,
    totalExpense,
    balance: totalIncome - totalExpense,
  };
}

async function getMonthlyStatistics(userId, year) {
  const numericYear = Number(year) || new Date().getFullYear();
  const start = new Date(Date.UTC(numericYear, 0, 1, 0, 0, 0, 0));
  const end = new Date(Date.UTC(numericYear + 1, 0, 1, 0, 0, 0, 0));

  const result = await Transaction.aggregate([
    {
      $match: {
        user: transactionUserId(userId),
        date: {
          $gte: start,
          $lt: end,
        },
      },
    },
    {
      $group: {
        _id: {
          month: { $month: "$date" },
          type: "$type",
        },
        total: { $sum: "$amount" },
      },
    },
  ]);

  const months = Array.from({ length: 12 }, (_, index) => ({
    month: index + 1,
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
  }));

  result.forEach((item) => {
    const month = months[item._id.month - 1];

    if (item._id.type === "income") {
      month.totalIncome = item.total;
    } else {
      month.totalExpense = item.total;
    }

    month.balance = month.totalIncome - month.totalExpense;
  });

  return {
    year: numericYear,
    months,
  };
}

function transactionUserId(userId) {
  return require("mongoose").Types.ObjectId.createFromHexString(userId);
}

module.exports = {
  createTransaction,
  listTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  getSummary,
  getMonthlyStatistics,
};
