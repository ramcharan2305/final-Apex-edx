import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Brain, Zap, Award } from 'lucide-react';

const StatCard = ({ icon: Icon, label, value, color }) => {
  return (
    <motion.div
      className="glass rounded-xl p-6"
      whileHover={{ y: -5 }}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-sm mb-1">{label}</p>
          <p className="text-3xl font-bold">{value}</p>
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </motion.div>
  );
};

const DashboardStats = ({ stats }) => {
  return (
    <motion.div
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <StatCard
        icon={TrendingUp}
        label="Average Score"
        value={`${stats.averageScore}%`}
        color="bg-gradient-primary"
      />
      <StatCard
        icon={Brain}
        label="Quiz Attempts"
        value={stats.totalQuizzes}
        color="bg-purple-500"
      />
      <StatCard
        icon={Zap}
        label="Progress"
        value={`${Math.round(stats.progress)}%`}
        color="bg-orange-500"
      />
      <StatCard
        icon={BarChart3}
        label="Steps Completed"
        value={`${stats.stepsCompleted}/${stats.totalSteps}`}
        color="bg-green-500"
      />
      <StatCard
        icon={Award}
        label="Merit Points"
        value={stats.meritPoints || 0}
        color="bg-yellow-500"
      />
    </motion.div>
  );
};

export default DashboardStats;
