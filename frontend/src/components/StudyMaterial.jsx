import { motion } from 'framer-motion';
import { BookOpen, Sparkles, ArrowRight } from 'lucide-react';

const StudyMaterial = ({ step, quizStepCount = 5, onStartQuiz, studyExplanation }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold mb-2">{step.title}</h2>
        <div className="flex items-center gap-3 text-sm text-gray-600">
          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
            step.difficulty === 'Beginner'
              ? 'bg-green-100 text-green-700'
              : step.difficulty === 'Intermediate'
              ? 'bg-yellow-100 text-yellow-700'
              : 'bg-red-100 text-red-700'
          }`}>
            {step.difficulty}
          </span>
          <span className="flex items-center gap-1">
            <Sparkles className="w-4 h-4 text-primary" />
            {step.duration}
          </span>
        </div>
      </div>

      {/* Quick summary from generation */}
      <div className="glass rounded-xl p-6 mb-6">
        <p className="text-gray-700">{step.description}</p>
      </div>

      {/* AI-generated study summary */}
      <div className="glass rounded-xl p-8 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <BookOpen className="w-6 h-6 text-primary" />
          <h3 className="text-xl font-bold">Study Summary</h3>
        </div>
        <div className="prose max-w-none text-gray-700 leading-relaxed whitespace-pre-line">
          {studyExplanation}
        </div>
      </div>

      {/* Ready to test CTA */}
      <motion.div
        className="text-center"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <p className="text-gray-600 mb-4">
          Ready to test your knowledge?
        </p>
        <motion.button
          onClick={onStartQuiz}
          className="px-8 py-4 bg-gradient-primary text-white rounded-lg font-bold text-lg hover-scale flex items-center space-x-2 mx-auto"
          whileHover={{ scale: 1.03 }}
        >
          <span>Test Me — {quizStepCount} Questions</span>
          <ArrowRight className="w-5 h-5" />
        </motion.button>
      </motion.div>
    </motion.div>
  );
};

export default StudyMaterial;
