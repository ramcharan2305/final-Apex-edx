const express = require('express');
const {
  generateRoadmap,
  getRoadmap,
  generateQuizForStep,
  getAllRoadmaps,
  generateStudy,
  deleteRoadmap,
} = require('../controllers/roadmapController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.post('/generate', authMiddleware, generateRoadmap);
router.get('/', authMiddleware, getRoadmap);
router.get('/all', authMiddleware, getAllRoadmaps);
router.post('/quiz', authMiddleware, generateQuizForStep);
router.post('/study', authMiddleware, generateStudy);
router.delete('/:id', authMiddleware, deleteRoadmap);

module.exports = router;
