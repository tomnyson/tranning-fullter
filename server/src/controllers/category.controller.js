const categoryService = require("../services/category.service");
const { sendSuccess } = require("../utils/response");

async function getCategories(req, res) {
  const categories = await categoryService.listCategories(req.user.id);
  return sendSuccess(res, {
    message: "Categories fetched successfully",
    data: categories,
  });
}

async function createCategory(req, res) {
  const category = await categoryService.createCategory(req.user.id, req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: "Category created successfully",
    data: category,
  });
}

async function deleteCategory(req, res) {
  await categoryService.deleteCategory(req.user.id, req.params.id);
  return sendSuccess(res, {
    message: "Category deleted successfully",
    data: null,
  });
}

module.exports = {
  getCategories,
  createCategory,
  deleteCategory,
};
