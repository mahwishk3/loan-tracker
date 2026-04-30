const Loan = require('../models/Loan.model');
const User = require('../models/User.model');
const { classifyLoan, calculateEMI } = require('../utils/ruleClassification');

// CREATE - Add new loan
exports.createLoan = async (req, res) => {
  console.log('📝 Creating loan:', req.body);
  try {
    const { lenderName, loanAmount, interestRate, tenureMonths, emiAmount, remainingAmount, remainingTenure, latePayments } = req.body;
    
    // Get user for income data
    const user = await User.findById(req.user.userId);
    console.log('👤 User found:', user?.email);
    
    // Apply Rule-based Classification
    const classification = classifyLoan({
      loanAmount,
      interestRate,
      remainingTenure: remainingTenure || tenureMonths,
      latePayments: latePayments || 0,
      emiAmount,
      monthlyIncome: user?.monthlyIncome || 0
    });
    
    console.log('📊 Classification:', classification);
    
    const loan = new Loan({
      user: req.user.userId,
      lenderName,
      loanAmount,
      interestRate,
      tenureMonths,
      emiAmount,
      remainingAmount: remainingAmount || loanAmount,
      remainingTenure: remainingTenure || tenureMonths,
      latePayments: latePayments || 0,
      riskLevel: classification.riskLevel,
      classificationReason: classification.classificationReason
    });
    
    await loan.save();
    console.log('✅ Loan saved:', loan._id);
    res.status(201).json(loan);
  } catch (error) {
    console.log('❌ Loan creation error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// READ - Get all loans for user
exports.getLoans = async (req, res) => {
  try {
    const loans = await Loan.find({ user: req.user.userId }).sort({ createdAt: -1 });
    res.json(loans);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// READ - Get single loan
exports.getLoanById = async (req, res) => {
  try {
    const loan = await Loan.findOne({ _id: req.params.id, user: req.user.userId });
    if (!loan) {
      return res.status(404).json({ message: 'Loan not found' });
    }
    res.json(loan);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// UPDATE - Update loan and re-classify
exports.updateLoan = async (req, res) => {
  try {
    const loan = await Loan.findOne({ _id: req.params.id, user: req.user.userId });
    if (!loan) {
      return res.status(404).json({ message: 'Loan not found' });
    }
    
    Object.assign(loan, req.body);
    
    const user = await User.findById(req.user.userId);
    const classification = classifyLoan({
      loanAmount: loan.loanAmount,
      interestRate: loan.interestRate,
      remainingTenure: loan.remainingTenure,
      latePayments: loan.latePayments,
      emiAmount: loan.emiAmount,
      monthlyIncome: user.monthlyIncome
    });
    
    loan.riskLevel = classification.riskLevel;
    loan.classificationReason = classification.classificationReason;
    
    await loan.save();
    res.json(loan);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// DELETE - Remove loan
exports.deleteLoan = async (req, res) => {
  try {
    const loan = await Loan.findOneAndDelete({ _id: req.params.id, user: req.user.userId });
    if (!loan) {
      return res.status(404).json({ message: 'Loan not found' });
    }
    res.json({ message: 'Loan deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// QUERY 1: Get high risk loans
exports.getHighRiskLoans = async (req, res) => {
  try {
    const loans = await Loan.find({
      user: req.user.userId,
      riskLevel: { $in: ['HIGH', 'CRITICAL'] }
    }).sort({ riskLevel: -1 });
    res.json(loans);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// QUERY 2: Get loan summary statistics
exports.getLoanSummary = async (req, res) => {
  try {
    const summary = await Loan.aggregate([
      { $match: { user: req.user.userId } },
      { $group: {
        _id: '$riskLevel',
        count: { $sum: 1 },
        totalAmount: { $sum: '$loanAmount' },
        avgInterestRate: { $avg: '$interestRate' }
      }},
      { $sort: { count: -1 } }
    ]);
    res.json(summary);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};