const QuizAttempt = require('../models/QuizAttempt');
const Roadmap = require('../models/Roadmap');
const User = require('../models/User');
const Quiz = require('../models/Quiz');
const { handleError, handleSuccess } = require('../utils/helpers');

exports.submitQuiz = async (req, res) => {
  try {
    const { quizId, roadmapId, stepId, answers } = req.body;
    const userId = req.userId;

    if (!quizId || !roadmapId || !stepId || !answers) {
      return handleError(res, 400, 'Missing required fields');
    }

    // Get quiz
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return handleError(res, 404, 'Quiz not found');
    }

    // Calculate score
    let score = 0;
    const answersWithCorrect = answers.map((answer, index) => {
      const question = quiz.questions[index];
      const isCorrect = answer === question.correctAnswer;
      if (isCorrect) score++;

      return {
        questionIndex: index,
        selectedAnswer: answer,
        isCorrect,
      };
    });

    const totalQuestions = quiz.questions.length;
    const percentageScore = (score / totalQuestions) * 100;

    // Get roadmap for topic
    const roadmap = await Roadmap.findById(roadmapId);
    
    // Save quiz attempt
    const quizAttempt = new QuizAttempt({
      userId,
      quizId,
      roadmapId,
      stepId,
      topic: roadmap ? roadmap.topic : 'Unknown',
      answers: answersWithCorrect,
      score,
      totalQuestions,
      percentageScore,
    });

    await quizAttempt.save();

    // Update user stats
    const user = await User.findById(userId);
    
    // Update average score
    const allAttempts = await QuizAttempt.find({ userId });
    const avgScore =
      allAttempts.reduce((sum, attempt) => sum + attempt.percentageScore, 0) /
      allAttempts.length;

    // Only mark step as completed if score is >= 60%
    if (percentageScore >= 60 && roadmap) {
      const stepIndex = roadmap.generatedSteps.findIndex(
        (s) => s.step === stepId
      );

      if (stepIndex !== -1) {
        roadmap.generatedSteps[stepIndex].isCompleted = true;
        roadmap.generatedSteps[stepIndex].quizScore = percentageScore;

        // Calculate overall completion
        const completedSteps = roadmap.generatedSteps.filter(
          (s) => s.isCompleted
        ).length;
        roadmap.completionStatus = (completedSteps / roadmap.totalSteps) * 100;

        // Unlock next step if exists
        if (stepIndex + 1 < roadmap.generatedSteps.length) {
          roadmap.currentStep = stepIndex + 2;
        }

        await roadmap.save();
      }

      // Award merit points for successful completion
      if (user) {
        user.totalQuizAttempts += 1;
        user.progress = roadmap.completionStatus;
        user.meritPoints = (user.meritPoints || 0) + 1;
        user.averageScore = avgScore;
        await user.save();
      }
    } else {
      // Score < 60%, don't complete step, but still update stats
      if (user) {
        user.totalQuizAttempts += 1;
        user.averageScore = avgScore;
        await user.save();
      }
    }

    return handleSuccess(res, 201, 'Quiz submitted successfully', {
      quizAttempt: {
        ...quizAttempt.toObject(),
        questions: quiz.questions.map((q, index) => ({
          question: q.question,
          yourAnswer: answersWithCorrect[index].selectedAnswer,
          correctAnswer: q.correctAnswer,
          isCorrect: answersWithCorrect[index].isCorrect,
          explanation: q.explanation,
        })),
      },
    });
  } catch (error) {
    console.error('Submit quiz error:', error);
    return handleError(res, 500, 'Failed to submit quiz');
  }
};

exports.getQuizHistory = async (req, res) => {
  try {
    const userId = req.userId;

    const history = await QuizAttempt.find({ userId })
      .sort({ createdAt: -1 })
      .limit(10);

    return handleSuccess(res, 200, 'Quiz history retrieved', { history });
  } catch (error) {
    console.error('Get quiz history error:', error);
    return handleError(res, 500, 'Failed to retrieve quiz history');
  }
};

exports.getQuizStats = async (req, res) => {
  try {
    const userId = req.userId;

    const attempts = await QuizAttempt.find({ userId });

    if (attempts.length === 0) {
      return handleSuccess(res, 200, 'No quiz attempts yet', {
        stats: {
          totalAttempts: 0,
          averageScore: 0,
          bestScore: 0,
          weakAreas: [],
          strongAreas: [],
        },
      });
    }

    const averageScore =
      attempts.reduce((sum, attempt) => sum + attempt.percentageScore, 0) /
      attempts.length;
    const bestScore = Math.max(
      ...attempts.map((attempt) => attempt.percentageScore)
    );

    // Identify weak and strong areas
    const scoreByTopic = {};
    attempts.forEach((attempt) => {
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
      .slice(0, 3)
      .map((item) => item.topic);

    const strongAreas = Object.entries(scoreByTopic)
      .map(([topic, scores]) => ({
        topic,
        avgScore:
          scores.reduce((a, b) => a + b, 0) / scores.length,
      }))
      .sort((a, b) => b.avgScore - a.avgScore)
      .slice(0, 3)
      .map((item) => item.topic);

    return handleSuccess(res, 200, 'Quiz stats retrieved', {
      stats: {
        totalAttempts: attempts.length,
        averageScore: Math.round(averageScore),
        bestScore: Math.round(bestScore),
        weakAreas,
        strongAreas,
      },
    });
  } catch (error) {
    console.error('Get quiz stats error:', error);
    return handleError(res, 500, 'Failed to retrieve quiz stats');
  }
};
