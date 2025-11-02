// client/src/components/Tasks/AddTaskModal.jsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiX } from 'react-icons/hi';
import { useTaskStore } from '../../store/taskStore';

const AddTaskModal = ({ isOpen, onClose, defaultDate }) => {
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState('Today');
  const [dueDate, setDueDate] = useState('');
  const [category, setCategory] = useState('Personal'); // <-- NEW
  const addTask = useTaskStore((state) => state.addTask);

  useEffect(() => {
    if (isOpen) {
      if (defaultDate) {
        setDueDate(defaultDate);
      }
    } else {
      // Reset the form
      setTitle('');
      setStatus('Today');
      setDueDate('');
      setCategory('Personal'); // <-- NEW
    }
  }, [isOpen, defaultDate]);
  
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title) return;

    addTask({
      title,
      status,
      dueDate: dueDate || null,
      category, // <-- NEW
    });
    
    onClose();
  };

  const backdropVariants = { hidden: { opacity: 0 }, visible: { opacity: 1 } };
  const modalVariants = { hidden: { opacity: 0, scale: 0.9 }, visible: { opacity: 1, scale: 1 } };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
          initial="hidden"
          animate="visible"
          exit="hidden"
          variants={backdropVariants}
          onClick={onClose}
        >
          <motion.div
            className="bg-deep-indigo rounded-2xl shadow-xl w-full max-w-lg p-8 border border-glass-border"
            variants={modalVariants}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-white">Add New Task</h3>
              <button onClick={onClose} className="text-white/60 hover:text-white">
                <HiX className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Title */}
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-white/80 mb-1">
                  Task Title
                </label>
                <input
                  type="text"
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Finish project report"
                  className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-pastel-violet"
                  required
                />
              </div>

              {/* --- NEW: CATEGORY DROPDOWN --- */}
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-white/80 mb-1">
                  Category
                </label>
                <select
                  id="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-white/20 text-white focus:outline-none focus:ring-2 focus:ring-pastel-violet"
                >
                  <option value="Personal">Personal</option>
                  <option value="Work">Work</option>
                  <option value="Study">Study</option>
                </select>
              </div>

              {/* Status */}
              <div>
                <label htmlFor="status" className="block text-sm font-medium text-white/80 mb-1">
                  Status
                </label>
                <select
                  id="status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-white/20 text-white focus:outline-none focus:ring-2 focus:ring-pastel-violet"
                >
                  <option value="Today">Today</option>
                  <option value="Upcoming">Upcoming</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              {/* Due Date */}
              <div>
                <label htmlFor="dueDate" className="block text-sm font-medium text-white/80 mb-1">
                  Due Date (Optional)
                </label>
                <input
                  type="date"
                  id="dueDate"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-white/20 text-white focus:outline-none focus:ring-2 focus:ring-pastel-violet"
                />
              </div>
              
              <button
                type="submit"
                className="w-full bg-primary hover:bg-secondary text-white font-bold py-3 px-6 rounded-lg shadow-lg transition duration-300"
              >
                Add Task
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AddTaskModal;