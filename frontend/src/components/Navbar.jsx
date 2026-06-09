import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Brain, BookOpen, BarChart3, Menu, X, Award } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { dashboardAPI } from '../services/api';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, refreshUser } = useAuth();

  useEffect(() => {
    // Refresh user data to get latest merit points
    const interval = setInterval(() => {
      refreshUser();
    }, 30000); // Refresh every 30 seconds
    
    return () => clearInterval(interval);
  }, [refreshUser]);

  const meritPoints = user?.meritPoints || 0;
  const toggleMenu = () => setIsOpen(!isOpen);

  return (
    <motion.nav
      className="fixed w-full top-0 z-50 glass backdrop-blur-lg border-b border-white/10"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="p-2 bg-gradient-primary rounded-lg group-hover:scale-110 transition">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <span className="font-bold text-xl gradient-text">ApexEdx</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              to="/"
              className="text-gray-700 hover:text-primary smooth-transition"
            >
              Home
            </Link>
            <Link
              to="/roadmap"
              className="text-gray-700 hover:text-primary smooth-transition"
            >
              Roadmap
            </Link>
            <Link
              to="/dashboard"
              className="text-gray-700 hover:text-primary smooth-transition"
            >
              Dashboard
            </Link>
            <Link
              to="/new-path"
              className="px-6 py-2 bg-gradient-primary text-white rounded-lg hover-scale"
            >
              New Path
            </Link>
            
            {/* Merit Points Badge */}
            {meritPoints > 0 && (
              <motion.div
                className="flex items-center space-x-1 px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                whileHover={{ scale: 1.05 }}
              >
                <Award className="w-4 h-4" />
                <span className="font-bold text-sm">{meritPoints}</span>
              </motion.div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden"
            onClick={toggleMenu}
          >
            {isOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <motion.div
            className="md:hidden pb-4 space-y-2"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
          >
            <Link
              to="/"
              className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
            >
              Home
            </Link>
            <Link
              to="/roadmap"
              className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
            >
              Roadmap
            </Link>
            <Link
              to="/dashboard"
              className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
            >
              Dashboard
            </Link>
          </motion.div>
        )}
      </div>
    </motion.nav>
  );
};

export default Navbar;
