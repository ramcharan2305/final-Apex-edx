import { motion } from 'framer-motion';
import { useState } from 'react';
import { Radio } from 'lucide-react';

const QuizQuestion = ({ question, options, selected, onChange }) => {
  return (
    <motion.div
      className="mb-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <p className="text-lg font-semibold mb-4">{question}</p>
      <div className="space-y-3">
        {options.map((option, index) => (
          <label
            key={index}
            className="flex items-center p-4 border-2 rounded-lg cursor-pointer smooth-transition hover:border-primary"
            style={{
              borderColor: selected === option ? '#667eea' : '#e5e7eb',
              backgroundColor:
                selected === option ? '#f0f4ff' : 'transparent',
            }}
          >
            <input
              type="radio"
              name="answer"
              value={option}
              checked={selected === option}
              onChange={() => onChange(option)}
              className="w-4 h-4 cursor-pointer"
            />
            <span className="ml-3 text-gray-700">{option}</span>
          </label>
        ))}
      </div>
    </motion.div>
  );
};

const QuizContainer = ({ quiz, onSubmit, loading }) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState(
    new Array(quiz.questions.length).fill(null)
  );

  const handleAnswer = (answer) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = answer;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrev = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = () => {
    if (answers.every((answer) => answer !== null)) {
      onSubmit(answers);
    }
  };

  const question = quiz.questions[currentQuestion];
  const allAnswered = answers.every((answer) => answer !== null);

  return (
    <motion.div
      className="max-w-2xl mx-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {/* Progress */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          <p className="text-sm font-semibold text-gray-600">
            Question {currentQuestion + 1} of {quiz.questions.length}
          </p>
          <p className="text-sm font-semibold text-gray-600">
            {Math.round(((currentQuestion + 1) / quiz.questions.length) * 100)}%
          </p>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <motion.div
            className="bg-gradient-primary h-2 rounded-full"
            initial={{ width: 0 }}
            animate={{
              width: `${((currentQuestion + 1) / quiz.questions.length) * 100}%`,
            }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      {/* Question */}
      <QuizQuestion
        question={question.question}
        options={question.options}
        selected={answers[currentQuestion]}
        onChange={handleAnswer}
      />

      {/* Navigation */}
      <div className="flex justify-between items-center mt-12">
        <button
          onClick={handlePrev}
          disabled={currentQuestion === 0}
          className="px-6 py-2 border-2 border-gray-300 rounded-lg font-semibold disabled:opacity-50"
        >
          Previous
        </button>

        <div className="flex space-x-2">
          {quiz.questions.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentQuestion(index)}
              className={`w-10 h-10 rounded-full font-semibold smooth-transition ${
                index === currentQuestion
                  ? 'bg-gradient-primary text-white'
                  : answers[index]
                  ? 'bg-green-200 text-green-700'
                  : 'bg-gray-200 text-gray-600'
              }`}
            >
              {index + 1}
            </button>
          ))}
        </div>

        {currentQuestion === quiz.questions.length - 1 ? (
          <motion.button
            onClick={handleSubmit}
            disabled={!allAnswered || loading}
            className="px-6 py-2 bg-gradient-primary text-white rounded-lg font-semibold disabled:opacity-50 hover-scale"
            whileHover={{ scale: 1.05 }}
          >
            {loading ? 'Submitting...' : 'Submit Quiz'}
          </motion.button>
        ) : (
          <button
            onClick={handleNext}
            className="px-6 py-2 bg-gradient-primary text-white rounded-lg font-semibold hover-scale"
          >
            Next
          </button>
        )}
      </div>
    </motion.div>
  );
};

export default QuizContainer;
