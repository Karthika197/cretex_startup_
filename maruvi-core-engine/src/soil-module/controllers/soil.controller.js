const { getCropRecommendation } = require('../services/soil.service');

const recommendSoilCrops = async (req, res) => {
  const { soilType, season, location } = req.query;

  const recommendation = await getCropRecommendation({
    soilType,
    season,
    location
  });

  res.json(recommendation);
};

module.exports = {
  recommendSoilCrops
};
