const express = require('express');
const { getAnalyticsController } = require('../controllers/admin.controller');

const router = express.Router();

/**
 * GET /api/admin/analytics
 * Retrieve analytics dashboard with:
 * - Total loan approvals
 * - Total commission earned
 * - Top performing crop
 * - Market summary by crop
 */
router.get('/analytics', getAnalyticsController);

module.exports = router;
