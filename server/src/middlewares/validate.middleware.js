const { validationResult } = require("express-validator");

function validateMiddleware(req, res, next) {
  const result = validationResult(req);

  if (result.isEmpty()) {
    return next();
  }

  return res.status(400).json({
    success: false,
    message: "Validation failed",
    errors: result.array().map((item) => ({
      field: item.path,
      message: item.msg,
    })),
  });
}

module.exports = validateMiddleware;
