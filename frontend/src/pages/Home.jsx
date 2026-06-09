import { motion } from 'framer-motion';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Features from '../components/Features';

const Home = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      <Hero />
      <Features />

      {/* Footer */}
      <motion.footer
        className="bg-gradient-primary text-white py-8 px-4 mt-20"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
      >
        <div className="max-w-7xl mx-auto text-center">
          <p>&copy; 2024 ApexEdx. All rights reserved.</p>
          <p className="text-sm mt-2">
            Powered by AI | Built for Learners
          </p>
        </div>
      </motion.footer>
    </div>
  );
};

export default Home;
