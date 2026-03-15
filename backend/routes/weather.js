const express = require('express');

const weatherRoutes = (pool) => {
  const router = express.Router();
  const weatherController = require('../controllers/weatherController')(pool);

  router.get('/', weatherController.getWeather);

  return router;
};

module.exports = weatherRoutes;