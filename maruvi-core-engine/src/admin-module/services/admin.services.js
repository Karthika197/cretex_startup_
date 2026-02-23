const { db } = require('../../config/firebase');

/**
 * Get total loan approvals count
 */
const getTotalLoanApprovals = async () => {
  try {
    const snapshot = await db.collection('loanApplications').get();
    return snapshot.size;
  } catch (error) {
    console.error('Error fetching total loan approvals:', error);
    return 0;
  }
};

/**
 * Get total commission earned (sum of commissionAmount)
 */
const getTotalCommissionEarned = async () => {
  try {
    const snapshot = await db.collection('commissionLedger').get();
    
    if (snapshot.empty) {
      return 0;
    }

    const totalCommission = snapshot.docs.reduce((sum, doc) => {
      const commissionAmount = Number(doc.data().commissionAmount) || 0;
      return sum + commissionAmount;
    }, 0);

    return totalCommission;
  } catch (error) {
    console.error('Error fetching total commission:', error);
    return 0;
  }
};

/**
 * Get top performing crop (crop with highest total commission)
 */
const getTopPerformingCrop = async () => {
  try {
    const snapshot = await db.collection('commissionLedger').get();
    
    if (snapshot.empty) {
      return null;
    }

    // Aggregate commission by crop
    const cropCommission = {};
    snapshot.docs.forEach((doc) => {
      const { cropName, commissionAmount } = doc.data();
      const normalizedCropName = String(cropName || '').trim();
      const commission = Number(commissionAmount) || 0;

      if (!cropCommission[normalizedCropName]) {
        cropCommission[normalizedCropName] = 0;
      }
      cropCommission[normalizedCropName] += commission;
    });

    // Find crop with highest commission
    let topCrop = null;
    let maxCommission = 0;

    Object.entries(cropCommission).forEach(([cropName, totalCommission]) => {
      if (totalCommission > maxCommission) {
        maxCommission = totalCommission;
        topCrop = { cropName, totalCommission };
      }
    });

    return topCrop;
  } catch (error) {
    console.error('Error fetching top performing crop:', error);
    return null;
  }
};

/**
 * Get market summary with latest trends for each crop
 */
const getMarketSummary = async () => {
  try {
    const snapshot = await db.collection('marketPrices').get();
    
    if (snapshot.empty) {
      return [];
    }

    // Group market prices by crop
    const cropMarkets = {};
    snapshot.docs.forEach((doc) => {
      const { cropName, district, price, date } = doc.data();
      const normalizedCropName = String(cropName || '').trim();

      if (!cropMarkets[normalizedCropName]) {
        cropMarkets[normalizedCropName] = [];
      }
      cropMarkets[normalizedCropName].push({
        district: String(district || '').trim(),
        price: Number(price) || 0,
        date: date || null
      });
    });

    // Calculate trend for each crop
    const marketSummary = Object.entries(cropMarkets).map(([cropName, prices]) => {
      // Sort by date (oldest to newest)
      const sortedPrices = prices.sort((a, b) => {
        if (!a.date || !b.date) return 0;
        return a.date.toMillis() - b.date.toMillis();
      });

      // Get latest price and previous price for trend
      const latestPrice = sortedPrices[sortedPrices.length - 1];
      const previousPrice = sortedPrices.length > 1 ? sortedPrices[sortedPrices.length - 2] : latestPrice;

      let trend = 'Stable';
      if (latestPrice.price > previousPrice.price) {
        trend = 'Rising';
      } else if (latestPrice.price < previousPrice.price) {
        trend = 'Falling';
      }

      // Get average price across all districts/entries
      const avgPrice = prices.reduce((sum, p) => sum + p.price, 0) / prices.length;

      return {
        cropName,
        latestPrice: latestPrice.price,
        averagePrice: Math.round(avgPrice * 100) / 100,
        trend,
        recordCount: prices.length
      };
    });

    return marketSummary.sort((a, b) => a.cropName.localeCompare(b.cropName));
  } catch (error) {
    console.error('Error fetching market summary:', error);
    return [];
  }
};

/**
 * Get complete analytics dashboard
 */
const getAnalyticsDashboard = async () => {
  try {
    const [totalLoans, totalCommission, topPerformingCrop, marketSummary] = await Promise.all([
      getTotalLoanApprovals(),
      getTotalCommissionEarned(),
      getTopPerformingCrop(),
      getMarketSummary()
    ]);

    return {
      totalLoans,
      totalCommission: Math.round(totalCommission * 100) / 100,
      topPerformingCrop,
      marketSummary
    };
  } catch (error) {
    console.error('Error generating analytics dashboard:', error);
    throw error;
  }
};

module.exports = {
  getTotalLoanApprovals,
  getTotalCommissionEarned,
  getTopPerformingCrop,
  getMarketSummary,
  getAnalyticsDashboard
};
