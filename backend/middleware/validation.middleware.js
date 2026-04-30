const { body, validationResult } = require('express-validator');


const validateLoan = [
  body('lenderName').notEmpty().withMessage('Lender name is required'),
  body('loanAmount').isNumeric().withMessage('Loan amount must be a number').isFloat({ min: 0 }),
  body('interestRate').isNumeric().withMessage('Interest rate must be a number').isFloat({ min: 0, max: 100 }),
  body('tenureMonths').isInt({ min: 1 }).withMessage('Tenure must be at least 1 month'),
  body('emiAmount').isNumeric().withMessage('EMI amount must be a number'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  }
];


const validateSignup = [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  }
];

module.exports = { validateLoan, validateSignup };