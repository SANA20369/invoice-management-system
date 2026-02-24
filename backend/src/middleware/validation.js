const { body } = require('express-validator');

exports.validateClient = [
  body('name').notEmpty().withMessage('Name is required').trim(),
  body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
  body('phone').notEmpty().withMessage('Phone is required'),
];

exports.validateInvoice = [
  body('client').isMongoId().withMessage('Invalid client ID'),
  body('invoiceDate').isISO8601().withMessage('Valid date required'),
  body('dueDate').isISO8601().withMessage('Valid due date required'),
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.name').notEmpty().withMessage('Item name required'),
  body('items.*.quantity').isFloat({ gt: 0 }).withMessage('Quantity must be > 0'),
  body('items.*.unitPrice').isFloat({ min: 0 }).withMessage('Price cannot be negative'),
];