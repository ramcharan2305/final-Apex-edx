import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { LogOut, Loader } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import DashboardStats from '../components/DashboardStats';
import DashboardAnalytics from '../components/DashboardAnalytics';
import { dashboardAPI } from '../services/api';

const Dashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [roadmaps, setRoadmaps] = useState([]);
  const [selectedRoadmapId, setSelectedRoadmapId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async (roadmapId) => {
    try {
      setLoading(true);
      setError(null);
      const response = await dashboardAPI.getDashboard(roadmapId);
      const data =
        response?.data?.data?.dashboard || response?.data?.dashboard || null;
      if (!data) {
        throw new Error('No dashboard payload returned from server');
      }
      setDashboard(data);
      setRoadmaps(data.allPaths || []);
      setSelectedRoadmapId(data.selectedRoadmapId || roadmapId || null);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
      setError(error.message || 'Unable to load dashboard data');
      setDashboard(null);
      setLoading(false);
    }
  };

  const handlePathChange = async (event) => {
    const roadmapId = event.target.value || null;
    setSelectedRoadmapId(roadmapId);
    await fetchDashboard(roadmapId);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Navbar />
        <div className="min-h-screen pt-32 pb-20 px-4 flex items-center justify-center">
          <motion.div
            className="text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <h1 className="text-3xl font-bold mb-4">Dashboard Error</h1>
            <p className="text-gray-600 mb-8">{error}</p>
          </motion.div>
        </div>
      </div>
    );
  }

  if (!dashboard || (!dashboard.activePath && dashboard.allPaths?.length === 0)) {
    return (
      <div>
        <Navbar />
        <div className="min-h-screen pt-32 pb-20 px-4 flex items-center justify-center">
          <motion.div
            className="text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <h1 className="text-3xl font-bold mb-4">No Data Yet</h1>
            <p className="text-gray-600 mb-8">
              Start a learning path to see your progress here
            </p>
            <a
              href="/roadmap"
              className="inline-block px-6 py-3 bg-gradient-primary text-white rounded-lg hover-scale font-semibold"
            >
              Go to Roadmap
            </a>
          </motion.div>
        </div>
      </div>
    );
  }

  const {
    user,
    progress,
    stats,
    quizHistory,
    weakAreas,
    strongAreas,
    recommendations,
    activePath,
  } = dashboard;
  const meritPoints = user.meritPoints || 0;

  return (
    <div>
      <Navbar />
      <div className="min-h-screen pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <motion.div
            className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 mb-10"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div>
              <h1 className="text-4xl font-bold mb-2">
                Welcome back, <span className="gradient-text">{user.name}</span>
              </h1>
              <p className="text-gray-600">
                You're {Math.round(progress.percentage)}% through{' '}
                <strong>{activePath?.topic || progress.currentTopic}</strong>
              </p>
            </div>
            <motion.button
              onClick={handleLogout}
              className="px-6 py-3 bg-red-500 text-white rounded-lg hover-scale flex items-center space-x-2 font-semibold"
              whileHover={{ scale: 1.05 }}
            >
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </motion.button>
          </motion.div>

          {activePath && (
            <motion.div
              className="glass rounded-xl p-6 mb-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-widest text-gray-500 mb-2">
                    Selected Learning Path
                  </p>
                  <h2 className="text-2xl font-bold mb-1">
                    {activePath.roadmapTitle}
                  </h2>
                  <p className="text-sm text-gray-600">
                    {activePath.topic} · {activePath.level} · {activePath.totalSteps} steps
                  </p>
                </div>
                {roadmaps.length > 1 && (
                  <div className="w-full max-w-xs">
                    <label className="block text-sm font-semibold mb-2">
                      Select a different path
                    </label>
                    <select
                      value={selectedRoadmapId || ''}
                      onChange={handlePathChange}
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 bg-white"
                    >
                      {roadmaps.map((rm) => (
                        <option key={rm.roadmapId} value={rm.roadmapId}>
                          {rm.roadmapTitle} ({Math.round(rm.completionStatus)}%)
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          <DashboardStats stats={{
            averageScore: stats.averageQuizScore,
            totalQuizzes: stats.totalQuizAttempts,
            progress: progress.percentage,
            stepsCompleted: progress.stepsCompleted,
            totalSteps: progress.totalSteps,
            meritPoints: meritPoints || 0,
          }} />

          {/* Progress Bar */}
          <motion.div
            className="glass rounded-xl p-6 mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Overall Progress</h3>
              <p className="text-2xl font-bold gradient-text">
                {Math.round(progress.percentage)}%
              </p>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <motion.div
                className="bg-gradient-primary h-4 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${progress.percentage}%` }}
                transition={{ duration: 1 }}
              />
            </div>
            <p className="text-sm text-gray-600 mt-3">
              {progress.stepsCompleted} of {progress.totalSteps} steps completed
            </p>
          </motion.div>

          {/* Analytics */}
          <DashboardAnalytics
            quizHistory={quizHistory}
            weakAreas={weakAreas}
            strongAreas={strongAreas}
            recommendations={recommendations}
          />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
