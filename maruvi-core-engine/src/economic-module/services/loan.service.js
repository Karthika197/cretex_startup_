const calculateLoanEligibility = ({ suitabilityScore, demandIndicator, landSize }) => {
  let eligibilityScore = 0;
  const normalizedDemandIndicator = String(demandIndicator || '').trim().toLowerCase();
  const normalizedLandSize = Number.parseFloat(landSize);
  const safeLandSize = Number.isFinite(normalizedLandSize) && normalizedLandSize > 0 ? normalizedLandSize : 0;

  if (Number(suitabilityScore) > 75) {
    eligibilityScore += 40;
  }

  if (normalizedDemandIndicator === 'high') {
    eligibilityScore += 30;
  }

  if (safeLandSize > 2) {
    eligibilityScore += 30;
  }

  let riskLevel = 'High';

  if (eligibilityScore >= 80) {
    riskLevel = 'Low';
  } else if (eligibilityScore >= 50) {
    riskLevel = 'Medium';
  }

  let estimatedLoanAmount = safeLandSize * 30000;

  if (riskLevel === 'High') {
    estimatedLoanAmount *= 0.7;
  }

  return {
    eligibilityScore,
    riskLevel,
    estimatedLoanAmount: Math.round(estimatedLoanAmount)
  };
};

module.exports = {
  calculateLoanEligibility
};
