const { body } = require("express-validator");

exports.invoiceValidation = [
  body("invoiceDate").isISO8601().withMessage("Invalid invoice date"),

  body("dueDate").custom((value, { req }) => {
    if (new Date(value) < new Date(req.body.invoiceDate)) {
      throw new Error("Due date cannot be before invoice date");
    }
    return true;
  }),

  body("items").isArray({ min: 1 }).withMessage("Invoice must have at least one item"),

  body("items.*.quantity")
    .isFloat({ gt: 0 })
    .withMessage("Quantity must be greater than zero"),

  body("items.*.unitPrice")
    .isFloat({ min: 0 })
    .withMessage("Price cannot be negative"),

  body("items.*.tax")
    .isFloat({ min: 0, max: 28 })
    .withMessage("Tax must be between 0 and 28%"),
];