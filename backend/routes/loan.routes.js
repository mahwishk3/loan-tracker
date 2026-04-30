const express = require('express');
const router = express.Router();
const loanController = require('../controllers/loan.controller');
const authMiddleware = require('../middleware/auth.middleware');
const { validateLoan } = require('../middleware/validation.middleware');


router.use(authMiddleware);


router.post('/', validateLoan, loanController.createLoan);
router.get('/', loanController.getLoans);
router.get('/high-risk', loanController.getHighRiskLoans);
router.get('/summary', loanController.getLoanSummary);
router.get('/:id', loanController.getLoanById);
router.put('/:id', loanController.updateLoan);
router.delete('/:id', loanController.deleteLoan);

module.exports = router;