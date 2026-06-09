import { motion } from 'framer-motion';
import { AlertCircle, Lightbulb } from 'lucide-react';

const DashboardAnalytics = ({
  quizHistory,
  weakAreas,
  strongAreas,
  recommendations,
}) => {
  return (
    <motion.div
      className="grid grid-cols-1 lg:grid-cols-2 gap-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {/* Quiz History */}
      <motion.div className="glass rounded-xl p-6">
        <h3 className="text-xl font-bold mb-4">Recent Quiz Attempts</h3>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {quizHistory.length > 0 ? (
            quizHistory.map((quiz, index) => (
              <motion.div
                key={index}
                className="flex items-center justify-between p-3 bg-white/50 rounded-lg"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div>
                  <p className="font-semibold text-gray-800">Step {quiz.stepId}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(quiz.completedAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold gradient-text">
                    {Math.round(quiz.score)}%
                  </p>
                  <p className="text-xs text-gray-500">
                    {quiz.correctAnswers}/{quiz.totalQuestions}
                  </p>
                </div>
              </motion.div>
            ))
          ) : (
            <p className="text-gray-500 text-center py-8">No quiz attempts yet</p>
          )}
        </div>
      </motion.div>

      {/* Areas & Recommendations */}
      <motion.div className="space-y-6">
        {/* Weak Areas */}
        <motion.div className="glass rounded-xl p-6">
          <div className="flex items-center space-x-2 mb-4">
            <AlertCircle className="w-5 h-5 text-red-500" />
            <h3 className="text-lg font-bold">Areas to Improve</h3>
          </div>
          {weakAreas.length > 0 ? (
            <div className="space-y-2">
              {weakAreas.map((area, index) => (
                <motion.div
                  key={index}
                  className="p-2 bg-red-50 rounded-lg text-red-700 text-sm font-semibold"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.1 }}
                >
                  • {area}
                </motion.div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No weak areas identified yet</p>
          )}
        </motion.div>

        {/* Strong Areas */}
        <motion.div className="glass rounded-xl p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Lightbulb className="w-5 h-5 text-yellow-500" />
            <h3 className="text-lg font-bold">Strong Areas</h3>
          </div>
          {strongAreas.length > 0 ? (
            <div className="space-y-2">
              {strongAreas.map((area, index) => (
                <motion.div
                  key={index}
                  className="p-2 bg-green-50 rounded-lg text-green-700 text-sm font-semibold"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.1 }}
                >
                  ✓ {area}
                </motion.div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">Keep learning to build strong areas</p>
          )}
        </motion.div>
      </motion.div>

      {/* AI Recommendations */}
      {recommendations.length > 0 && (
        <motion.div className="glass rounded-xl p-6 lg:col-span-2">
          <div className="flex items-center space-x-2 mb-4">
            <Lightbulb className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-bold">AI Recommendations</h3>
          </div>
          <div className="space-y-3">
            {recommendations.map((rec, index) => (
              <motion.div
                key={index}
                className="p-3 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg border-l-4 border-primary"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <p className="text-gray-700 text-sm">{rec}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default DashboardAnalytics;
