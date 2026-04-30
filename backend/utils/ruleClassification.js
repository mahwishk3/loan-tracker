const classifyLoan = (loanData) => {
  const { loanAmount, interestRate, remainingTenure, latePayments, emiAmount, monthlyIncome } = loanData;
  
  let riskLevel = 'LOW';
  let classificationReason = [];
  
  // RULE 1: High Loan Amount Rule
  if (loanAmount > 100000) {
    riskLevel = 'MEDIUM';
    classificationReason.push('High loan amount (>₹1,00,000)');
  }
  if (loanAmount > 500000) {
    riskLevel = 'HIGH';
    classificationReason.push('Very high loan amount (>₹5,00,000)');
  }
  
  // RULE 2: High Interest Rate Rule
  if (interestRate > 15) {
    if (riskLevel !== 'HIGH') riskLevel = 'MEDIUM';
    classificationReason.push(`High interest rate (${interestRate}% > 15%)`);
  }
  if (interestRate > 20) {
    riskLevel = 'HIGH';
    classificationReason.push(`Critical interest rate (${interestRate}% > 20%)`);
  }
  
  // RULE 3: Late Payment Rule
  if (latePayments >= 1 && latePayments <= 2) {
    if (riskLevel !== 'HIGH') riskLevel = 'MEDIUM';
    classificationReason.push(`${latePayments} late payment(s) recorded`);
  }
  if (latePayments >= 3) {
    riskLevel = 'CRITICAL';
    classificationReason.push(`Multiple late payments (${latePayments}) - DEFAULT RISK`);
  }
  
  // RULE 4: Near Completion Rule
  if (remainingTenure <= 3 && remainingTenure > 0) {
    classificationReason.push(`Near completion (${remainingTenure} months remaining)`);
    if (riskLevel === 'LOW') {
      classificationReason.push('Good progress - almost paid off!');
    }
  }
  
  // RULE 5: EMI Stress Rule
  if (monthlyIncome && emiAmount > monthlyIncome * 0.4) {
    riskLevel = 'HIGH';
    classificationReason.push(`EMI stress: EMI (${emiAmount}) > 40% of income (${monthlyIncome})`);
  }
  if (monthlyIncome && emiAmount > monthlyIncome * 0.5) {
    riskLevel = 'CRITICAL';
    classificationReason.push(`Severe EMI stress: EMI > 50% of income`);
  }
  
  // RULE 6: Zero Late Payments - Good standing
  if (latePayments === 0 && riskLevel === 'LOW') {
    classificationReason.push('Excellent payment record');
  }
  
  if (classificationReason.length === 0) {
    classificationReason.push('Loan is in good standing');
  }
  
  return {
    riskLevel,
    classificationReason: classificationReason.join('; ')
  };
};

const calculateEMI = (principal, rate, tenureMonths) => {
  const monthlyRate = rate / 12 / 100;
  const emi = principal * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths) / (Math.pow(1 + monthlyRate, tenureMonths) - 1);
  return Math.round(emi);
};

module.exports = { classifyLoan, calculateEMI };