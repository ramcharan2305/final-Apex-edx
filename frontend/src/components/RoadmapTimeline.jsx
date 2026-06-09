import { motion } from 'framer-motion';
import { Lock, Check, BookOpen, Clock, Zap } from 'lucide-react';
import { useState } from 'react';

const RoadmapCard = ({
  step,
  title,
  description,
  difficulty,
  duration,
  isCompleted,
  isLocked,
  onStudy,
  index,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const difficultyColor = {
    Beginner: 'bg-green-100 text-green-700',
    Intermediate: 'bg-yellow-100 text-yellow-700',
    Advanced: 'bg-red-100 text-red-700',
  };

  return (
    <motion.div
      className="relative"
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      viewport={{ once: true }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Timeline line */}
      {index !== 0 && (
        <div
          className={`absolute left-6 top-0 -translate-y-full h-8 w-1 ${
            isCompleted ? 'bg-gradient-primary' : 'bg-gray-300'
          }`}
        />
      )}

      <div
        className={`glass rounded-xl p-6 hover-scale ${
          isLocked ? 'opacity-60' : ''
        }`}
      >
        <div className="flex items-start space-x-4">
          {/* Step number circle */}
          <motion.div
            className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center font-bold text-white ${
              isCompleted
                ? 'bg-gradient-primary'
                : isLocked
                ? 'bg-gray-300'
                : 'bg-gradient-primary'
            }`}
            whileHover={{ scale: 1.1 }}
          >
            {isCompleted ? (
              <Check className="w-6 h-6" />
            ) : isLocked ? (
              <Lock className="w-5 h-5" />
            ) : (
              step
            )}
          </motion.div>

          {/* Content */}
          <div className="flex-grow">
            <h3 className="text-xl font-bold mb-2">{title}</h3>
            <p className="text-gray-600 mb-4">{description}</p>

            <div className="flex flex-wrap items-center gap-3">
              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${difficultyColor[difficulty]}`}>
                {difficulty}
              </span>
              <div className="flex items-center space-x-1 text-gray-500 text-sm">
                <Clock className="w-4 h-4" />
                <span>{duration}</span>
              </div>
            </div>
          </div>

          {/* Action button */}
          {!isLocked && !isCompleted && (
            <motion.button
              onClick={onStudy}
              className="px-6 py-2 bg-gradient-primary text-white rounded-lg hover-scale whitespace-nowrap"
              whileHover={{ scale: 1.05 }}
            >
              Study
            </motion.button>
          )}

          {isCompleted && (
            <div className="px-6 py-2 bg-green-100 text-green-700 rounded-lg font-semibold whitespace-nowrap">
              Done
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

const RoadmapTimeline = ({ roadmap, onStudyStep }) => {
  return (
    <div className="space-y-6">
      {roadmap.generatedSteps.map((step, index) => (
        <RoadmapCard
          key={step.step}
          step={step.step}
          title={step.title}
          description={step.description}
          difficulty={step.difficulty}
          duration={step.duration}
          isCompleted={step.isCompleted}
          isLocked={step.step > 1 && !roadmap.generatedSteps[step.step - 2]?.isCompleted}
          onStudy={() => onStudyStep(step)}
          index={index}
        />
      ))}
    </div>
  );
};

export default RoadmapTimeline;
