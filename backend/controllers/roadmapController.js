const Roadmap = require('../models/Roadmap');
const Quiz = require('../models/Quiz');
const User = require('../models/User');
const { generateRoadmap, generateQuiz, generateStudyMaterial } = require('../services/aiService');
const { handleError, handleSuccess } = require('../utils/helpers');

exports.generateRoadmap = async (req, res) => {
  try {
    const { topic, level, goal } = req.body;
    const userId = req.userId;

    if (!topic || !level || !goal) {
      return handleError(res, 400, 'Please provide topic, level, and goal');
    }

    // Generate roadmap using AI
    const roadmapSteps = await generateRoadmap(topic, level, goal);

    if (!Array.isArray(roadmapSteps) || roadmapSteps.length === 0) {
      return handleError(res, 500, 'Failed to generate roadmap');
    }

    // Save roadmap to database
    const roadmap = new Roadmap({
      userId,
      topic,
      level,
      goal,
      roadmapTitle: `${topic} - ${level} Level`,
      generatedSteps: roadmapSteps,
      currentStep: 1,
      completionStatus: 0,
      totalSteps: roadmapSteps.length,
    });

    await roadmap.save();

    // Update user's current skill
    await User.findByIdAndUpdate(userId, {
      currentSkill: topic,
      progress: 0,
    });

    return handleSuccess(res, 201, 'Roadmap generated successfully', {
      roadmap,
    });
  } catch (error) {
    console.error('Generate roadmap error:', error);
    return handleError(res, 500, 'Failed to generate roadmap');
  }
};

exports.getRoadmap = async (req, res) => {
  try {
    const userId = req.userId;

    const roadmap = await Roadmap.findOne({ userId }).sort({ createdAt: -1 });

    if (!roadmap) {
      return handleSuccess(res, 200, 'No roadmap found', { roadmap: null });
    }

    return handleSuccess(res, 200, 'Roadmap retrieved', { roadmap });
  } catch (error) {
    console.error('Get roadmap error:', error);
    return handleError(res, 500, 'Failed to retrieve roadmap');
  }
};

exports.generateQuizForStep = async (req, res) => {
  try {
    const { roadmapId, stepId } = req.body;

    if (!roadmapId || !stepId) {
      return handleError(res, 400, 'Please provide roadmapId and stepId');
    }

    const roadmap = await Roadmap.findById(roadmapId);
    if (!roadmap) {
      return handleError(res, 404, 'Roadmap not found');
    }

    const step = roadmap.generatedSteps.find((s) => s.step === stepId);
    if (!step) {
      return handleError(res, 404, 'Step not found in roadmap');
    }

    // Check if quiz already exists for this step
    let quiz = await Quiz.findOne({
      roadmapId,
      stepId,
    });

    if (!quiz) {
      // Generate quiz using AI
      const quizQuestions = await generateQuiz(
        roadmap.topic,
        step.title,
        step.difficulty
      );

      if (!Array.isArray(quizQuestions) || quizQuestions.length === 0) {
        return handleError(res, 500, 'Failed to generate quiz');
      }

      quiz = new Quiz({
        roadmapId,
        stepId,
        topic: roadmap.topic,
        questions: quizQuestions,
      });

      await quiz.save();
    }

    return handleSuccess(res, 200, 'Quiz retrieved', { quiz });
  } catch (error) {
    console.error('Generate quiz error:', error);
    return handleError(res, 500, 'Failed to generate quiz');
  }
};

exports.getAllRoadmaps = async (req, res) => {
  try {
    const userId = req.userId;

    const roadmaps = await Roadmap.find({ userId }).sort({ createdAt: -1 });

    return handleSuccess(res, 200, 'Roadmaps retrieved', { roadmaps });
  } catch (error) {
    console.error('Get all roadmaps error:', error);
    return handleError(res, 500, 'Failed to retrieve roadmaps');
  }
};
  
// Delete a roadmap
exports.deleteRoadmap = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const roadmap = await Roadmap.findOneAndDelete({ _id: id, userId });
    if (!roadmap) {
      return handleError(res, 404, 'Roadmap not found');
    }

    return handleSuccess(res, 200, 'Roadmap deleted successfully');
  } catch (error) {
    console.error('Delete roadmap error:', error);
    return handleError(res, 500, 'Failed to delete roadmap');
  }
};

// ── Study Material ──────────────────────────────────────────────────────────
exports.generateStudy = async (req, res) => {
  try {
    const { roadmapId, stepId } = req.body;
    const userId = req.userId;

    if (!roadmapId || !stepId) {
      return handleError(res, 400, 'Please provide roadmapId and stepId');
    }

    const roadmap = await Roadmap.findOne({ _id: roadmapId, userId });
    if (!roadmap) {
      return handleError(res, 404, 'Roadmap not found');
    }

    const step = roadmap.generatedSteps.find((s) => s.step === stepId);
    if (!step) {
      return handleError(res, 404, 'Step not found in roadmap');
    }

    // Check if study material already cached on the step
    if (step.studyExplanation) {
      return handleSuccess(res, 200, 'Study material retrieved', {
        explanation: step.studyExplanation,
      });
    }

    // Generate study material using AI
    const studyExplanation = await generateStudyMaterial(
      roadmap.topic,
      step.title,
      step.difficulty,
      step.description
    );

    // Cache it on the roadmap step using atomic update to avoid version conflicts
    const updatedStep = roadmap.generatedSteps.map((s) =>
      s.step === stepId ? { ...s, studyExplanation } : s
    );
    await Roadmap.findByIdAndUpdate(
      roadmapId,
      { $set: { generatedSteps: updatedStep } }
    );

    return handleSuccess(res, 200, 'Study material generated', {
      explanation: studyExplanation,
    });
  } catch (error) {
    console.error('Generate study material error:', error);
    return handleError(res, 500, 'Failed to generate study material');
  }
};