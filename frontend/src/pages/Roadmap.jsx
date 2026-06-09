import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import RoadmapTimeline from '../components/RoadmapTimeline';
import QuizContainer from '../components/QuizContainer';
import QuizResults from '../components/QuizResults';
import { roadmapAPI, quizAPI, studyAPI } from '../services/api';
import { Plus, Loader, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const MODE = { ROADMAP: 'roadmap', QUIZ: 'quiz' };

const Roadmap = () => {
  const [roadmaps, setRoadmaps] = useState([]);
  const [selectedRoadmapId, setSelectedRoadmapId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState(MODE.ROADMAP);
  const [quiz, setQuiz] = useState(null);
  const [quizLoading, setQuizLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [quizResults, setQuizResults] = useState(null);
  const [quizStepId, setQuizStepId] = useState(null);
  const { refreshUser } = useAuth();
  const navigate = useNavigate();

  const selectedRoadmap = roadmaps.find(rm => rm._id === selectedRoadmapId) || null;

  useEffect(() => {
    fetchAllRoadmaps();
  }, []);

  const fetchAllRoadmaps = async () => {
    try {
      const response = await roadmapAPI.getAllRoadmaps();
      const data = response.data.data.roadmaps;
      setRoadmaps(data);
      setLoading(false);
      if (selectedRoadmapId) {
        const exists = data.some(rm => rm._id === selectedRoadmapId);
        if (exists) {
          return;
        }
      }
      if (data.length > 0) {
        setSelectedRoadmapId(data[0]._id);
      } else {
        setSelectedRoadmapId(null);
      }
    } catch (error) {
      console.error('Error fetching roadmaps:', error);
      setLoading(false);
    }
  };

  const handleDeleteRoadmap = async () => {
    if (!selectedRoadmapId) return;
    if (!window.confirm('Are you sure you want to delete this learning path?')) return;
    try {
      await roadmapAPI.deleteRoadmap(selectedRoadmapId);
      toast.success('Roadmap deleted');
      const response = await roadmapAPI.getAllRoadmaps();
      const data = response.data.data.roadmaps;
      setRoadmaps(data);
      if (data.length > 0) {
        setSelectedRoadmapId(data[0]._id);
      } else {
        setSelectedRoadmapId(null);
      }
    } catch (error) {
      console.error('Delete roadmap error:', error);
      toast.error('Failed to delete roadmap');
    }
  };

  const handleStudyStep = (step) => {
    if (!selectedRoadmap) return;
    navigate(`/study/${selectedRoadmap._id}/${step.step}`);
  };

  const handleRetakeQuiz = async () => {
    if (!selectedRoadmap || !quizStepId) return;
    try {
      const quizResponse = await roadmapAPI.generateQuiz({
        roadmapId: selectedRoadmap._id,
        stepId: quizStepId,
      });
      setQuiz(quizResponse.data.data.quiz);
      setShowResults(false);
      setQuizResults(null);
    } catch (error) {
      toast.error('Failed to load new quiz');
    }
  };

  const handleQuizResultsClose = () => {
    if (!quizResults?.passed) {
      setShowResults(false);
      setQuizResults(null);
    } else {
      setShowResults(false);
      setMode(MODE.ROADMAP);
      setQuiz(null);
      setQuizStepId(null);
      refreshUser();
      fetchAllRoadmaps();
    }
  };

  const handleQuizSubmit = async (answers) => {
    if (!selectedRoadmap || !quiz || !quizStepId) return;
    try {
      const response = await quizAPI.submitQuiz({
        quizId: quiz._id,
        roadmapId: selectedRoadmap._id,
        stepId: quizStepId,
        answers: answers,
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

      if (percentageScore >= 60) {
        refreshUser();
        setTimeout(() => {
          fetchAllRoadmaps();
        }, 2000);
      }
    } catch (error) {
      toast.error('Failed to submit quiz');
      console.error('Error submitting quiz:', error);
    }
  };

  const handleStartQuizFromRoadmap = async (step) => {
    if (!selectedRoadmap) return;
    setQuizStepId(step.step);
    setQuizLoading(true);
    setMode(MODE.QUIZ);
    try {
      const quizResponse = await roadmapAPI.generateQuiz({
        roadmapId: selectedRoadmap._id,
        stepId: step.step,
      });
      setQuiz(quizResponse.data.data.quiz);
    } catch (error) {
      toast.error('Failed to load quiz');
    } finally {
      setQuizLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (roadmaps.length === 0) {
    return (
      <div>
        <Navbar />
        <div className="min-h-screen pt-32 pb-20 px-4 flex items-center justify-center">
          <motion.div
            className="text-center max-w-md"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-4xl font-bold mb-4 gradient-text">No Roadmap Yet</h1>
            <p className="text-gray-600 mb-8">
              Create your first learning path to get started
            </p>
            <a
              href="/new-path"
              className="inline-flex items-center space-x-2 px-8 py-4 bg-gradient-primary text-white rounded-lg hover-scale font-semibold"
            >
              <Plus className="w-5 h-5" />
              <span>Create New Path</span>
            </a>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div className="min-h-screen pt-32 pb-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8 flex flex-col md:flex-row md:items-start md:justify-between">
            <div className="mb-4 md:mb-0">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Learning Path
              </label>
              <select
                value={selectedRoadmapId || ''}
                onChange={(e) => setSelectedRoadmapId(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {roadmaps.map((rm) => (
                  <option key={rm._id} value={rm._id}>
                    {rm.roadmapTitle} - Progress: {Math.round(rm.completionStatus)}%
                  </option>
                ))}
              </select>
            </div>
            {selectedRoadmap && (
              <div className="flex-1 text-right">
                <div className="flex flex-col items-end">
                  <h1 className="text-4xl font-bold gradient-text mb-2">
                    {selectedRoadmap.roadmapTitle}
                  </h1>
                  <button
                    onClick={handleDeleteRoadmap}
                    className="text-red-500 hover:text-red-400 mb-2"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <p className="text-gray-600">
                    Progress: {Math.round(selectedRoadmap.completionStatus)}%
                  </p>
                  <div className="mt-4 w-full max-w-xs bg-gray-200 rounded-full h-3">
                    <motion.div
                      className="bg-gradient-primary h-3 rounded-full"
                      initial={{ width: 0 }}
                      animate={{
                        width: `${selectedRoadmap.completionStatus}%`,
                      }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {selectedRoadmap && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <RoadmapTimeline
                roadmap={selectedRoadmap}
                onStudyStep={handleStudyStep}
              />
            </motion.div>
          )}

          {mode === MODE.QUIZ && quizLoading && (
            <div className="flex items-center justify-center py-20">
              <Loader className="w-8 h-8 animate-spin text-primary" />
            </div>
          )}

          {mode === MODE.QUIZ && !quizLoading && showResults && quizResults && (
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

          {mode === MODE.QUIZ && !quizLoading && !showResults && quiz && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="mb-8">
                <h2 className="text-3xl font-bold mb-2">
                  Quiz
                </h2>
                <button
                  onClick={() => {
                    setMode(MODE.ROADMAP);
                    setQuiz(null);
                    setQuizStepId(null);
                  }}
                  className="text-primary hover:underline text-sm font-semibold"
                >
                  ← Back to Roadmap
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

export default Roadmap;