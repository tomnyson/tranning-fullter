const Category = require("../models/Category");
const Transaction = require("../models/Transaction");
const AppError = require("../utils/app-error");

function serializeCategory(category) {
  return {
    id: category._id.toString(),
    name: category.name,
    type: category.type,
    user: category.user.toString(),
    createdAt: category.createdAt,
    updatedAt: category.updatedAt,
  };
}

async function listCategories(userId) {
  const categories = await Category.find({ user: userId }).sort({ name: 1, createdAt: -1 });
  return categories.map(serializeCategory);
}

async function createCategory(userId, payload) {
  const category = await Category.create({
    name: payload.name,
    type: payload.type,
    user: userId,
  });

  return serializeCategory(category);
}

async function deleteCategory(userId, categoryId) {
  const category = await Category.findOne({ _id: categoryId, user: userId });

  if (!category) {
    throw new AppError("Category not found", 404);
  }

  const transactionCount = await Transaction.countDocuments({
    user: userId,
    category: categoryId,
  });

  if (transactionCount > 0) {
    throw new AppError("Category cannot be deleted because it is used by transactions", 409);
  }

  await category.deleteOne();
}

async function findOwnedCategory(userId, categoryId) {
  const category = await Category.findOne({ _id: categoryId, user: userId });

  if (!category) {
    throw new AppError("Category not found", 404);
  }

  return category;
}

module.exports = {
  listCategories,
  createCategory,
  deleteCategory,
  findOwnedCategory,
  serializeCategory,
};
