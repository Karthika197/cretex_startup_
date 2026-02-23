const { db } = require('../../config/firebase');

const normalize = (value) => String(value || '').trim().toLowerCase();

const getCropRecommendation = async ({ soilType, season, location }) => {
  const normalizedSoilType = normalize(soilType);
  const normalizedSeason = normalize(season);
  const normalizedLocation = String(location || '').trim();
  const hasLocation = Boolean(normalizedLocation);

  const snapshot = await db
    .collection('cropRules')
    .where('soilType', '==', normalizedSoilType)
    .get();

  const allRules = snapshot.docs.map((doc) => doc.data());

  const matchedRules = allRules.filter((rule) => {
    const ruleSeason = rule.season ? normalize(rule.season) : null;
    const isSeasonMatch = ruleSeason ? ruleSeason === normalizedSeason : true;
    return isSeasonMatch;
  });

  const recommendedCrops = matchedRules.flatMap((rule) => {
    const crops = Array.isArray(rule.crops) ? rule.crops : [];
    return crops.map((crop) => {
      const baseScore = Number(crop.baseScore) || 0;
      const suitabilityScore = baseScore + (hasLocation ? 5 : 0);
      const seasonText = rule.season ? `${rule.season} season` : 'the selected season';

      return {
        cropName: crop.cropName,
        suitabilityScore,
        reasoning: `Suitable for ${normalizedSoilType} soil during ${seasonText}.`
      };
    });
  });

  return {
    recommendedCrops
  };
};

module.exports = {
  getCropRecommendation
};
