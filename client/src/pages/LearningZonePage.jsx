// client/src/pages/LearningZonePage.jsx

import React, { useState } from 'react';
// --- 1. IMPORT AnimatePresence ---
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineLightningBolt, HiOutlineSparkles, HiOutlineBookOpen, HiOutlineTrash } from 'react-icons/hi';
import axios from 'axios';
import { useAuthStore } from '../store/authStore';
import { useLearningStore } from '../store/learningStore';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const LearningZonePage = () => {
  const [topic, setTopic] = useState('');
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(false);
  const { user } = useAuthStore((state) => state);

  const { history, addLesson, clearHistory } = useLearningStore();

  const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    headers: {
      Authorization: `Bearer ${user.token}`,
    },
  });

  const handleGenerate = async (type) => {
    if (!topic) return;
    setLoading(true);
    setLesson(null);

    try {
      const response = await api.post('/learn', { topic, type });
      
      const newLesson = {
        id: Date.now(), 
        topic: topic,
        content: response.data.content,
        type: type, 
      };

      setLesson(newLesson); 
      addLesson(newLesson); 
      
    } catch (error) {
      console.error('Error generating content:', error);
      setLesson({
        id: Date.now(),
        topic: 'Error',
        content: 'Sorry, I couldn\'t generate content. Please try again.',
        type: 'error',
      });
    }
    setLoading(false);
  };

  const getLessonTypeStyles = (type) => {
    switch (type) {
      case 'quiz':
        return 'border-yellow-400/50 bg-yellow-400/10';
      case 'takeaways':
        return 'border-blue-400/50 bg-blue-400/10';
      case 'lesson':
      default:
        return 'border-fuchsia-400/50 bg-fuchsia-400/10';
    }
  };

  return (
    <div className="p-8 md:p-12 h-full text-white">
      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* --- Main Content (Left Column) --- */}
        <div className="w-full lg:w-2/3">
          {/* Header */}
          <motion.header
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-10"
          >
            <h1 className="text-4xl font-bold text-white mb-4">Learning Zone</h1>
            <p className="text-lg text-white/60">
              Use your AI assistant to learn something new.
            </p>
          </motion.header>

          {/* Generator Box */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-glass-bg backdrop-blur-lg border border-glass-border rounded-2xl shadow-xl p-6 mb-8"
          >
            <h2 className="text-2xl font-semibold mb-4">
              What do you want to learn about?
            </h2>
            <div className="space-y-4">
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., 'React Hooks' or 'The Roman Empire'"
                className="w-full px-4 py-3 rounded-lg bg-white/10 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-fuchsia-400"
                disabled={loading}
              />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={() => handleGenerate('lesson')}
                  disabled={loading}
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-primary text-white font-semibold rounded-lg shadow-lg hover:bg-secondary transition-all disabled:opacity-50"
                >
                  <HiOutlineBookOpen className="w-5 h-5" />
                  <span>Generate Lesson</span>
                </button>
                <button
                  onClick={() => handleGenerate('takeaways')}
                  disabled={loading}
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-white/10 text-white/80 font-semibold rounded-lg hover:bg-white/20 transition-all disabled:opacity-50"
                >
                  <HiOutlineLightningBolt className="w-5 h-5" />
                  <span>Key Takeaways</span>
                </button>
                <button
                  onClick={() => handleGenerate('quiz')}
                  disabled={loading}
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-white/10 text-white/80 font-semibold rounded-lg hover:bg-white/20 transition-all disabled:opacity-50"
                >
                  <HiOutlineSparkles className="w-5 h-5" />
                  <span>Generate Quiz</span>
                </button>
              </div>
            </div>
          </motion.div>

          {/* Lesson/Quiz Display Area */}
          {/* --- 2. THIS IS WHERE THE FIX WAS NEEDED --- */}
          <AnimatePresence>
            {loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center p-8"
              >
                <p className="text-lg text-white/70">Generating your content...</p>
              </motion.div>
            )}
            {lesson && !loading && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`bg-glass-bg backdrop-blur-lg border-l-4 rounded-xl shadow-xl p-6 ${getLessonTypeStyles(lesson.type)}`}
              >
                <h2 className="text-3xl font-bold mb-4 capitalize">
                  {lesson.topic}
                </h2>
                <div className="prose prose-invert prose-lg max-w-none">
                  <Markdown remarkPlugins={[remarkGfm]}>{lesson.content}</Markdown>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* --- History Sidebar (Right Column) --- */}
        <motion.aside
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="w-full lg:w-1/3"
        >
          <div className="bg-glass-bg backdrop-blur-lg border border-glass-border rounded-2xl shadow-xl p-6 sticky top-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-white">History</h3>
              <button
                onClick={clearHistory}
                title="Clear all history"
                className="flex items-center gap-1 text-sm text-white/50 hover:text-red-400 transition-colors"
              >
                <HiOutlineTrash className="w-4 h-4" />
                <span>Clear All</span>
              </button>
            </div>
            
            {/* History List */}
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {history.length > 0 ? (
                history.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setLesson(item)} 
                    className={`w-full text-left p-4 rounded-lg border-l-4 transition-all hover:bg-white/20 ${getLessonTypeStyles(item.type)}`}
                  >
                    <p className="font-semibold text-white capitalize">{item.topic}</p>
                    <p className="text-xs text-white/60 capitalize">{item.type}</p>
                  </button>
                ))
              ) : (
                <p className="text-white/50 text-sm p-4 text-center">
                  Your generated lessons will appear here.
                </p>
              )}
            </div>
          </div>
        </motion.aside>
      </div>
    </div>
  );
};

export default LearningZonePage;