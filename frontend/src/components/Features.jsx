import { motion } from 'framer-motion';
import { Zap, Brain, TrendingUp } from 'lucide-react';

const FeatureCard = ({ icon: Icon, title, description, delay }) => {
  return (
    <motion.div
      className="glass rounded-2xl p-8 hover-scale"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      viewport={{ once: true }}
    >
      <div className="flex justify-center mb-4">
        <div className="p-4 bg-gradient-primary rounded-full">
          <Icon className="w-8 h-8 text-white" />
        </div>
      </div>
      <h3 className="text-xl font-bold text-center mb-2">{title}</h3>
      <p className="text-gray-600 text-center">{description}</p>
    </motion.div>
  );
};

const Features = () => {
  const features = [
    {
      icon: Brain,
      title: 'AI-Powered Paths',
      description:
        'Personalized learning roadmaps crafted by AI based on your goals.',
    },
    {
      icon: Zap,
      title: 'Adaptive Quizzes',
      description:
        'Smart quizzes that adapt to your learning level and pace.',
    },
    {
      icon: TrendingUp,
      title: 'Track Progress',
      description:
        'Real-time dashboard to monitor your entire learning journey.',
    },
  ];

  return (
    <section className="py-20 px-4">
      <div className="max-w-7xl mx-auto">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl font-bold mb-4">Powerful Features</h2>
          <p className="text-gray-600 text-lg">
            Everything you need to accelerate your learning
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <FeatureCard key={index} {...feature} delay={index * 0.2} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
