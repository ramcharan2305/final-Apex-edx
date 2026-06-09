import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import StudyMaterial from '../components/StudyMaterial';
import QuizContainer from '../components/QuizContainer';
import QuizResults from '../components/QuizResults';
import { roadmapAPI, quizAPI, studyAPI } from '../services/api';
import { Loader } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Study = () => {
  const { roadmapId, stepId } = useParams();
  const navigate = useNavigate();
  const [roadmap, setRoadmap] = useState(null);
  const [step, setStep] = useState(null);
  const [studyExplanation, setStudyExplanation] = useState('');
  const [studyLoading, setStudyLoading] = useState(true);
  const [quiz, setQuiz] = useState(null);
  const [showResults, setShowResults] = useState(false);
  const [quizResults, setQuizResults] = useState(null);
  const [mode, setMode] = useState('study');
  const { refreshUser } = useAuth();

  useEffect(() => {
    loadStudyMaterial();
  }, [roadmapId, stepId]);

  const loadStudyMaterial = async () => {
    try {
      const roadmapResponse = await roadmapAPI.getAllRoadmaps();
      const roadmaps = roadmapResponse.data.data.roadmaps;
      const foundRoadmap = roadmaps.find(rm => rm._id === roadmapId);
      
      if (!foundRoadmap) {
        toast.error('Roadmap not found');
        navigate('/roadmap');
        return;
      }
      
      setRoadmap(foundRoadmap);
      const foundStep = foundRoadmap.generatedSteps.find(s => s.step === parseInt(stepId));
      
      if (!foundStep) {
        toast.error('Step not found');
        navigate('/roadmap');
        return;
      }
      
      setStep(foundStep);

      // Pre-fetch the quiz in the background
      const quizPromise = roadmapAPI.generateQuiz({
        roadmapId,
        stepId: parseInt(stepId),
      });

      // Fetch study explanation
      const studyResponse = await studyAPI.getStudyMaterial({
        roadmapId,
        stepId: parseInt(stepId),
      });

      setStudyExplanation(studyResponse.data.data.explanation);

      // Wait for quiz to be ready
      const quizResponse = await quizPromise;
      setQuiz(quizResponse.data.data.quiz);
    } catch (error) {
      toast.error('Failed to load study material');
      console.error('Error loading study material:', error);
      navigate('/roadmap');
    } finally {
      setStudyLoading(false);
    }
  };

  const handleStartQuiz = () => {
    setMode('quiz');
  };

  const handleBackToRoadmap = () => {
    navigate('/roadmap');
  };

  const handleQuizSubmit = async (answers) => {
    if (!roadmap || !quiz || !step) return;
    try {
      const response = await quizAPI.submitQuiz({
        quizId: quiz._id,
        roadmapId,
        stepId: step.step,
        answers,
      });

      const { quizAttempt } = response.data.data;
      const percentageScore = (quizAttempt.score / quizAttempt.totalQuestions) * 100;

      setQuizResults({
        score: quizAttempt.score,
        totalQuestions: quizAttempt.totalQuestions,
        questions: quizAttempt.questions,
        percentageScore,
        passed: percentageScore >= 60,
      });

      setShowResults(true);
      toast.success('Quiz submitted successfully!');

      // Removed auto-navigation - user must click Continue to Next Step
    } catch (error) {
      toast.error('Failed to submit quiz');
      console.error('Error submitting quiz:', error);
    }
  };

  const handleQuizResultsClose = () => {
    if (!quizResults?.passed) {
      setMode('study');
      setShowResults(false);
      setQuizResults(null);
    } else {
      setShowResults(false);
      navigate('/roadmap');
    }
  };

  const handleRetakeQuiz = async () => {
    try {
      const quizResponse = await roadmapAPI.generateQuiz({
        roadmapId,
        stepId: step.step,
      });
      setQuiz(quizResponse.data.data.quiz);
      setShowResults(false);
      setQuizResults(null);
    } catch (error) {
      toast.error('Failed to load new quiz');
    }
  };

  if (studyLoading || !step || !roadmap) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Navbar />
        <Loader className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div className="min-h-screen pt-32 pb-20 px-4">
        <div className="max-w-4xl mx-auto">
          {mode === 'study' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <button
                onClick={handleBackToRoadmap}
                className="text-primary hover:underline text-sm font-semibold mb-6"
              >
                ← Back to Roadmap
              </button>
              <StudyMaterial
                step={step}
                quizStepCount={quiz?.questions?.length || 5}
                onStartQuiz={handleStartQuiz}
                studyExplanation={studyExplanation}
              />
            </motion.div>
          )}

          {mode === 'quiz' && showResults && quizResults && (
            <QuizResults
              questions={quizResults.questions}
              score={quizResults.score}
              totalQuestions={quizResults.totalQuestions}
              percentageScore={quizResults.percentageScore}
              passed={quizResults.passed}
              onRetake={handleRetakeQuiz}
              onClose={handleQuizResultsClose}
            />
          )}

          {mode === 'quiz' && !showResults && quiz && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="mb-8">
                <h2 className="text-3xl font-bold mb-2">{step.title} Quiz</h2>
                <button
                  onClick={() => {
                    setMode('study');
                  }}
                  className="text-primary hover:underline text-sm font-semibold"
                >
                  ← Back to Study
                </button>
              </div>
              <QuizContainer
                quiz={quiz}
                onSubmit={handleQuizSubmit}
                loading={false}
              />
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Study;