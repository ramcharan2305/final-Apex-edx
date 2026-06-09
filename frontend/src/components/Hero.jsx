import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';

const Hero = () => {
  return (
    <section className="pt-32 pb-20 px-4 min-h-screen flex items-center">
      <div className="max-w-7xl mx-auto w-full">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          {/* Badge */}
          <motion.div
            className="inline-flex items-center space-x-2 bg-white/50 backdrop-blur px-4 py-2 rounded-full mb-6 border border-white/20"
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-semibold text-gray-700">
              AI-Powered Learning Platform
            </span>
          </motion.div>

          {/* Main Heading */}
          <motion.h1
            className="text-5xl md:text-7xl font-bold mb-6 gradient-text"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            Personalized Learning System
          </motion.h1>

          {/* Subheading */}
          <motion.p
            className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            Get a personalized roadmap, smart quizzes, and real-time progress
            tracking — all powered by artificial intelligence.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            className="flex flex-col md:flex-row justify-center items-center gap-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <Link
              to="/new-path"
              className="px-8 py-4 bg-gradient-primary text-white rounded-lg hover-scale flex items-center space-x-2 font-semibold"
            >
              <span>Start Learning</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="#features"
              className="px-8 py-4 glass rounded-lg border border-white/20 hover-scale font-semibold"
            >
              View Demo
            </Link>
          </motion.div>

          {/* Floating Cards Animation */}
          <motion.div
            className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            {[
              { label: '10K+', desc: 'Active Learners' },
              { label: '100+', desc: 'Learning Paths' },
              { label: '4.9★', desc: 'User Rating' },
            ].map((stat, index) => (
              <motion.div
                key={index}
                className="glass rounded-xl p-4"
                whileHover={{ y: -5 }}
              >
                <p className="text-2xl font-bold gradient-text">{stat.label}</p>
                <p className="text-sm text-gray-600">{stat.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
