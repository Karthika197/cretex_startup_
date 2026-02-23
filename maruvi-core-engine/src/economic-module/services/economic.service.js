const { getCropRecommendation } = require('../../soil-module/services/soil.service');
const { getMarketInsight } = require('./market.service');
const { calculateLoanEligibility } = require('./loan.service');

const getFullInsight = async ({ soilType, season, location, district, landSize }) => {
  const soilResponse = await getCropRecommendation({ soilType, season, location });
  const parsedLandSize = Number.parseFloat(landSize);
  const safeLandSize = Number.isFinite(parsedLandSize) && parsedLandSize > 0 ? parsedLandSize : 0;

  // Handle empty soil response
  if (!soilResponse.recommendedCrops || soilResponse.recommendedCrops.length === 0) {
    return {
      soilInput: { soilType, season, location },
      marketDistrict: district,
      landSize: safeLandSize,
      message: 'No suitable crops found',
      recommendedCrops: []
    };
  }

  const insights = await Promise.all(
    soilResponse.recommendedCrops.map(async (crop) => {
      const marketInsight = await getMarketInsight(crop.cropName, district);
      const loanInsight = calculateLoanEligibility({
        suitabilityScore: crop.suitabilityScore,
        demandIndicator: marketInsight.demandIndicator,
        landSize: safeLandSize
      });

      return {
        cropName: crop.cropName,
        suitabilityScore: crop.suitabilityScore,
        reasoning: crop.reasoning,
        market: {
          currentPrice: marketInsight.currentPrice,
          trend: marketInsight.trend,
          demandIndicator: marketInsight.demandIndicator
        },
        loan: loanInsight
      };
    })
  );

  return {
    soilInput: { soilType, season, location },
    marketDistrict: district,
    landSize: safeLandSize,
    recommendedCrops: insights
  };
};

module.exports = {
  getFullInsight
};
