const express = require('express');

const authRoutes = (pool) => {
  const router = express.Router();
  const authController = require('../controllers/authController')(pool);

  router.post('/register', authController.register);
  router.post('/login', authController.login);

  return router;
};

module.exports = authRoutes;