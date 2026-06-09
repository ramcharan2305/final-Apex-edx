const User = require('../models/User');
const Roadmap = require('../models/Roadmap');
const QuizAttempt = require('../models/QuizAttempt');
const { handleError, handleSuccess } = require('../utils/helpers');
const { generateRecommendation } = require('../services/aiService');

exports.getDashboard = async (req, res) => {
  try {
    const userId = req.userId;
    const { roadmapId } = req.query;

    // Get user data
    const user = await User.findById(userId);
    if (!user) {
      return handleError(res, 404, 'User not found');
    }

    // Get all roadmaps for this user
    const roadmaps = await Roadmap.find({ userId }).sort({ createdAt: -1 });
    const activeRoadmap = roadmapId
      ? roadmaps.find((rm) => rm._id.toString() === roadmapId) || roadmaps[0] || null
      : roadmaps[0] || null;

    // Get quiz attempts for the active roadmap only
    const quizAttempts = await QuizAttempt.find({
      userId,
      ...(activeRoadmap ? { roadmapId: activeRoadmap._id } : {}),
    })
      .sort({ createdAt: -1 })
      .limit(5);

    // Calculate stats
    const totalQuizzes = quizAttempts.length;
    const averageScore =
      totalQuizzes > 0
        ? Math.round(
            quizAttempts.reduce((sum, q) => sum + q.percentageScore, 0) /
              totalQuizzes
          )
        : 0;

    const stepsCompleted = activeRoadmap
      ? activeRoadmap.generatedSteps.filter((s) => s.isCompleted).length
      : 0;

    // Identify weak and strong areas
    const scoreByTopic = {};
    quizAttempts.forEach((attempt) => {
      if (!scoreByTopic[attempt.topic]) {
        scoreByTopic[attempt.topic] = [];
      }
      scoreByTopic[attempt.topic].push(attempt.percentageScore);
    });

    const weakAreas = Object.entries(scoreByTopic)
      .map(([topic, scores]) => ({
        topic,
        avgScore:
          scores.reduce((a, b) => a + b, 0) / scores.length,
      }))
      .sort((a, b) => a.avgScore - b.avgScore)
      .slice(0, 2)
      .map((item) => item.topic);

    const strongAreas = Object.entries(scoreByTopic)
      .map(([topic, scores]) => ({
        topic,
        avgScore:
          scores.reduce((a, b) => a + b, 0) / scores.length,
      }))
      .sort((a, b) => b.avgScore - a.avgScore)
      .slice(0, 2)
      .map((item) => item.topic);

    // Generate AI recommendations
    let recommendations = [];
    if (user.progress > 0) {
      try {
        recommendations = await generateRecommendation(
          user.progress,
          weakAreas,
          strongAreas
        );
      } catch (error) {
        console.error('Failed to generate recommendations:', error);
        recommendations = [
          'Keep practicing to improve your weak areas!',
          'Review the concepts from your recent quizzes.',
          'Take more quizzes to solidify your learning.',
        ];
      }
    }

    // Quiz history with detailed info
    const quizHistory = quizAttempts.map((attempt) => ({
      stepId: attempt.stepId,
      score: Math.round(attempt.percentageScore),
      totalQuestions: attempt.totalQuestions,
      correctAnswers: attempt.score,
      completedAt: attempt.completedAt,
      topic: attempt.topic,
    }));

    return handleSuccess(res, 200, 'Dashboard data retrieved', {
      dashboard: {
        selectedRoadmapId: activeRoadmap ? activeRoadmap._id.toString() : null,
        activePath: activeRoadmap
          ? {
              roadmapId: activeRoadmap._id.toString(),
              roadmapTitle: activeRoadmap.roadmapTitle,
              topic: activeRoadmap.topic,
              level: activeRoadmap.level,
              totalSteps: activeRoadmap.totalSteps,
              completionStatus: activeRoadmap.completionStatus,
              currentStep: activeRoadmap.currentStep,
              goal: activeRoadmap.goal,
            }
          : null,
        allPaths: roadmaps.map((rm) => ({
          roadmapId: rm._id.toString(),
          roadmapTitle: rm.roadmapTitle,
          topic: rm.topic,
          level: rm.level,
          completionStatus: rm.completionStatus,
          totalSteps: rm.totalSteps,
          currentStep: rm.currentStep,
        })),
        user: {
          name: user.name,
          email: user.email,
          streak: user.streak,
          meritPoints: user.meritPoints || 0,
        },
        progress: {
          percentage: Math.round(
            activeRoadmap ? activeRoadmap.completionStatus : user.progress
          ),
          stepsCompleted,
          totalSteps: activeRoadmap ? activeRoadmap.totalSteps : 0,
          currentTopic: activeRoadmap ? activeRoadmap.topic : user.currentSkill,
        },
        stats: {
          averageQuizScore: averageScore,
          totalQuizAttempts: totalQuizzes,
          bestScore:
            quizAttempts.length > 0
              ? Math.max(...quizAttempts.map((q) => q.percentageScore))
              : 0,
        },
        quizHistory,
        weakAreas,
        strongAreas,
        recommendations,
      },
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    return handleError(res, 500, 'Failed to retrieve dashboard data');
  }
};

exports.updateProgress = async (req, res) => {
  try {
    const { roadmapId, stepId, isCompleted } = req.body;
    const userId = req.userId;

    if (!roadmapId || stepId === undefined) {
      return handleError(res, 400, 'Missing required fields');
    }

    const roadmap = await Roadmap.findById(roadmapId);
    if (!roadmap || roadmap.userId.toString() !== userId) {
      return handleError(res, 404, 'Roadmap not found');
    }

    const stepIndex = roadmap.generatedSteps.findIndex(
      (s) => s.step === stepId
    );
    if (stepIndex === -1) {
      return handleError(res, 404, 'Step not found');
    }

    if (isCompleted !== undefined) {
      roadmap.generatedSteps[stepIndex].isCompleted = isCompleted;
    }

    const completedSteps = roadmap.generatedSteps.filter(
      (s) => s.isCompleted
    ).length;
    roadmap.completionStatus = (completedSteps / roadmap.totalSteps) * 100;

    await roadmap.save();

    // Update user progress
    await User.findByIdAndUpdate(userId, {
      progress: roadmap.completionStatus,
    });

    return handleSuccess(res, 200, 'Progress updated', { roadmap });
  } catch (error) {
    console.error('Update progress error:', error);
    return handleError(res, 500, 'Failed to update progress');
  }
};

exports.getStats = async (req, res) => {
  try {
    const userId = req.userId;

    const user = await User.findById(userId);
    const roadmap = await Roadmap.findOne({ userId }).sort({ createdAt: -1 });
    const quizAttempts = await QuizAttempt.find({ userId });

    if (!user) {
      return handleError(res, 404, 'User not found');
    }

    const stats = {
      averageScore: user.averageScore,
      totalQuizzes: user.totalQuizAttempts,
      progress: user.progress,
      streak: user.streak,
      stepsCompleted: roadmap
        ? roadmap.generatedSteps.filter((s) => s.isCompleted).length
        : 0,
      totalSteps: roadmap ? roadmap.totalSteps : 0,
      quizCount: quizAttempts.length,
      meritPoints: user.meritPoints || 0,
    };

    return handleSuccess(res, 200, 'Stats retrieved', { stats });
  } catch (error) {
    console.error('Get stats error:', error);
    return handleError(res, 500, 'Failed to retrieve stats');
  }
};
