const express = require('express');
const {
  getDashboard,
  updateProgress,
  getStats,
} = require('../controllers/dashboardController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.get('/', authMiddleware, getDashboard);
router.post('/progress', authMiddleware, updateProgress);
router.get('/stats', authMiddleware, getStats);

module.exports = router;
