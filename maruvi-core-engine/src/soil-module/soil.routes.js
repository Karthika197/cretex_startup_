const express = require('express');
const { recommendSoilCrops } = require('./controllers/soil.controller');

const router = express.Router();

router.get('/ping', (req, res) => {
  res.send('Soil module ready');
});

router.get('/recommend', recommendSoilCrops);

module.exports = router;
