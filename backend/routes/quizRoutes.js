const express = require('express');
const {
  submitQuiz,
  getQuizHistory,
  getQuizStats,
} = require('../controllers/quizController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.post('/submit', authMiddleware, submitQuiz);
router.get('/history', authMiddleware, getQuizHistory);
router.get('/stats', authMiddleware, getQuizStats);

module.exports = router;
