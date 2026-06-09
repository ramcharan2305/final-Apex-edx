import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import Navbar from '../components/Navbar';
import { roadmapAPI } from '../services/api';

const NewPath = () => {
  const [formData, setFormData] = useState({
    topic: '',
    level: 'Beginner',
    goal: 'Learn',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await roadmapAPI.generateRoadmap(formData);

      if (response.status === 200 || response.status === 201) {
        window.location.href = '/roadmap';
      }
    } catch (error) {
      console.error('Error generating roadmap:', error);
      alert(`Failed to generate roadmap: ${error.response?.data?.message || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="min-h-screen pt-32 pb-20 px-4">
        <div className="max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-4xl font-bold gradient-text mb-8 text-center">
              Create Your Learning Path
            </h1>

            <div className="glass rounded-2xl p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Topic */}
                <div>
                  <label className="block text-lg font-semibold mb-3 text-gray-700">
                    What do you want to learn?
                  </label>
                  <input
                    type="text"
                    name="topic"
                    value={formData.topic}
                    onChange={handleChange}
                    placeholder="e.g., Python, Web Development, Data Science..."
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary smooth-transition text-lg"
                    required
                  />
                </div>

                {/* Level */}
                <div>
                  <label className="block text-lg font-semibold mb-3 text-gray-700">
                    Your Current Level
                  </label>
                  <div className="grid grid-cols-3 gap-4">
                    {['Beginner', 'Intermediate', 'Advanced'].map((level) => (
                      <label
                        key={level}
                        className={`p-4 border-2 rounded-lg cursor-pointer smooth-transition text-center font-semibold ${
                          formData.level === level
                            ? 'border-primary bg-primary/10 text-primary'
                            : 'border-gray-200 text-gray-700 hover:border-primary'
                        }`}
                      >
                        <input
                          type="radio"
                          name="level"
                          value={level}
                          checked={formData.level === level}
                          onChange={handleChange}
                          className="hidden"
                        />
                        {level}
                      </label>
                    ))}
                  </div>
                </div>

                {/* Goal */}
                <div>
                  <label className="block text-lg font-semibold mb-3 text-gray-700">
                    What's your goal?
                  </label>
                  <select
                    name="goal"
                    value={formData.goal}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary smooth-transition text-lg"
                  >
                    <option>Learn</option>
                    <option>Master</option>
                    <option>Build Project</option>
                    <option>Get Job</option>
                  </select>
                </div>

                {/* Submit */}
                <motion.button
                  type="submit"
                  disabled={loading}
                  className="w-full px-6 py-4 bg-gradient-primary text-white rounded-lg font-bold text-lg hover-scale disabled:opacity-50 flex items-center justify-center space-x-2"
                  whileHover={{ scale: 1.02 }}
                >
                  <Plus className="w-6 h-6" />
                  <span>
                    {loading ? 'Generating Your Path...' : 'Generate My Path'}
                  </span>
                </motion.button>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default NewPath;
