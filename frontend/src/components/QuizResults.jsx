import { motion } from 'framer-motion';
import { CheckCircle, XCircle, RefreshCw } from 'lucide-react';

const QuizResults = ({ questions, score, totalQuestions, percentageScore, passed, onRetake, onClose }) => {
  const percentage = percentageScore || Math.round((score / totalQuestions) * 100);
  const isPassed = passed !== undefined ? passed : percentage >= 70;

  return (
    <motion.div
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <motion.div
        className="bg-white rounded-2xl p-8 max-w-2xl max-h-[90vh] overflow-y-auto"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Score Display */}
        <div className="text-center mb-8">
          <motion.div
            className={`inline-flex items-center justify-center w-24 h-24 rounded-full mb-4 ${
              isPassed
                ? 'bg-green-100'
                : 'bg-red-100'
            }`}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
          >
            {isPassed ? (
              <CheckCircle className="w-16 h-16 text-green-600" />
            ) : (
              <XCircle className="w-16 h-16 text-red-600" />
            )}
          </motion.div>

          <h2 className="text-3xl font-bold mb-2">
            {isPassed ? 'Excellent!' : 'Keep Learning!'}
          </h2>
          <p className="text-5xl font-bold gradient-text mb-2">
            {percentage}%
          </p>
          <p className="text-gray-600">
            You got {score} out of {totalQuestions} correct
          </p>
          {!isPassed && (
            <p className="text-red-600 mt-2 font-semibold">
              You need 60% to pass. Please review and retake the quiz.
            </p>
          )}
        </div>

        {/* Results Details */}
        <div className="space-y-4 mb-8">
          {questions.map((question, index) => (
            <motion.div
              key={index}
              className={`p-4 rounded-lg border-2 ${
                question.isCorrect
                  ? 'border-green-200 bg-green-50'
                  : 'border-red-200 bg-red-50'
              }`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <div className="flex items-start space-x-3">
                <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center font-bold text-white ${
                  question.isCorrect ? 'bg-green-500' : 'bg-red-500'
                }`}>
                  {question.isCorrect ? '✓' : '✗'}
                </div>
                <div className="flex-grow">
                  <p className="font-semibold mb-2">{question.question}</p>
                  <p className="text-sm mb-2">
                    <strong>Your answer:</strong> {question.yourAnswer}
                  </p>
                  {!question.isCorrect && (
                    <p className="text-sm mb-2">
                      <strong>Correct answer:</strong> {question.correctAnswer}
                    </p>
                  )}
                  <p className="text-sm text-gray-700 italic">
                    {question.explanation}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-4">
          {!isPassed && onRetake && (
            <motion.button
              onClick={onRetake}
              className="flex-1 px-6 py-3 bg-gradient-primary text-white rounded-lg font-semibold hover-scale flex items-center justify-center space-x-2"
              whileHover={{ scale: 1.02 }}
            >
              <RefreshCw className="w-5 h-5" />
              <span>Retake Quiz</span>
            </motion.button>
          )}
          <motion.button
            onClick={onClose}
            className={`${!isPassed && onRetake ? 'flex-1' : 'w-full'} px-6 py-3 ${
              isPassed ? 'bg-gradient-primary text-white' : 'bg-gray-300 text-gray-700'
            } rounded-lg font-semibold hover-scale`}
            whileHover={{ scale: 1.02 }}
          >
            {isPassed ? 'Continue to Next Step' : 'Back to Study Material'}
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default QuizResults;
