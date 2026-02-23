const express = require('express');
const {
  getMarketInsightController,
  getFullInsightController,
  approveLoanController,
  getCommissionSummaryController
} = require('./controllers/economic.controller');

const router = express.Router();

router.get('/ping', (req, res) => {
  res.send('Economic module ready');
});

router.get('/market', getMarketInsightController);
router.get('/full-insight', getFullInsightController);
router.post('/loan/approve', approveLoanController);
router.get('/commission-summary', getCommissionSummaryController);

module.exports = router;
