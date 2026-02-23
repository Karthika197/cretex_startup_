const { getMarketInsight } = require('../services/market.service');
const { getFullInsight } = require('../services/economic.service');
const {
  recordCommission,
  getCommissionSummary
} = require('../services/commission.service');

const getMarketInsightController = async (req, res) => {
  const { cropName, district } = req.query;

  const insight = await getMarketInsight(cropName, district);

  res.json(insight);
};

const getFullInsightController = async (req, res) => {
  try {
    const { soilType, season, location, district, landSize } = req.query;

    // Validate required parameters
    const missingParams = [];
    if (!soilType) missingParams.push('soilType');
    if (!season) missingParams.push('season');
    if (!location) missingParams.push('location');
    if (!district) missingParams.push('district');
    if (!landSize) missingParams.push('landSize');

    if (missingParams.length > 0) {
      return res.status(400).json({
        error: 'Missing required query parameters',
        missingParams,
        message: `Required parameters: ${missingParams.join(', ')}`
      });
    }

    const insight = await getFullInsight({
      soilType,
      season,
      location,
      district,
      landSize
    });

    res.json(insight);
  } catch (error) {
    console.error('Error in getFullInsightController:', error);
    res.status(500).json({
      error: 'Failed to retrieve full insight',
      message: error.message || 'Internal server error'
    });
  }
};

const approveLoanController = async (req, res) => {
  const { cropName, loanAmount } = req.body;

  const record = await recordCommission({
    cropName,
    loanAmount,
    commissionRate: 0.05
  });

  res.json(record);
};

const getCommissionSummaryController = async (req, res) => {
  const summary = await getCommissionSummary();

  res.json(summary);
};

module.exports = {
  getMarketInsightController,
  getFullInsightController,
  approveLoanController,
  getCommissionSummaryController
};
