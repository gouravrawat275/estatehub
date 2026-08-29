const { validationResult } = require('express-validator');

// Runs after an array of express-validator checks; returns a friendly
// 422 with the first validation message if any check failed.
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: errors.array()[0].msg,
      error: { fields: errors.array().map((e) => ({ field: e.path, message: e.msg })) },
    });
  }
  next();
};

module.exports = validate;
