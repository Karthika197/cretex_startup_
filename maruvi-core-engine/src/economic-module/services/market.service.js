const { db } = require('../../config/firebase');

const normalize = (value) => String(value || '').trim();

const getMarketInsight = async (cropName, district) => {
  const normalizedCropName = normalize(cropName);
  const normalizedDistrict = normalize(district);

  const snapshot = await db
    .collection('marketPrices')
    .where('cropName', '==', normalizedCropName)
    .where('district', '==', normalizedDistrict)
    .orderBy('date', 'asc')
    .get();

  if (snapshot.empty) {
    return {
      cropName: normalizedCropName,
      currentPrice: null,
      trend: 'Unknown',
      demandIndicator: 'Unknown'
    };
  }

  const entries = snapshot.docs.map((doc) => doc.data());
  const lastEntry = entries[entries.length - 1];
  const previousEntry = entries.length > 1 ? entries[entries.length - 2] : lastEntry;

  const currentPrice = Number(lastEntry.price);
  const previousPrice = Number(previousEntry.price);

  let trend = 'Stable';

  if (currentPrice > previousPrice) {
    trend = 'Rising';
  } else if (currentPrice < previousPrice) {
    trend = 'Falling';
  }

  let demandIndicator = 'Medium';

  if (trend === 'Rising') {
    demandIndicator = 'High';
  } else if (trend === 'Falling') {
    demandIndicator = 'Low';
  }

  return {
    cropName: lastEntry.cropName || normalizedCropName,
    currentPrice: Number.isFinite(currentPrice) ? currentPrice : null,
    trend,
    demandIndicator
  };
};

module.exports = {
  getMarketInsight
};
