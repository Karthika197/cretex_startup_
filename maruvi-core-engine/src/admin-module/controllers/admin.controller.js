const { getAnalyticsDashboard } = require('../services/admin.services');

const getAnalyticsController = async (req, res) => {
  try {
    const analytics = await getAnalyticsDashboard();
    res.json(analytics);
  } catch (error) {
    console.error('Error in getAnalyticsController:', error);
    res.status(500).json({
      error: 'Failed to retrieve analytics',
      message: error.message || 'Internal server error'
    });
  }
};

module.exports = {
  getAnalyticsController
};
