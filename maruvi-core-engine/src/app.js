const express = require('express');
const cors = require('cors');
const soilRoutes = require('./soil-module/soil.routes');
const economicRoutes = require('./economic-module/economic.routes');
const adminRoutes = require('./admin-module/routes/admin.routes');

require('./config/firebase');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/soil', soilRoutes);
app.use('/api/economic', economicRoutes);
app.use('/api/admin', adminRoutes);

app.get('/health', (req, res) => {
  res.send('Server running');
});

module.exports = app;
