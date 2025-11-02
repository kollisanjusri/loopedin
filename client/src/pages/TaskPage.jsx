// client/src/pages/TaskPage.jsx

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTaskStore } from '../store/taskStore';
import TaskColumn from '../components/Tasks/TaskColumn';
import AddTaskModal from '../components/Tasks/AddTaskModal';
import TaskCalendar from '../components/Tasks/TaskCalendar';
import { HiPlus, HiOutlineViewList, HiOutlineCalendar } from 'react-icons/hi';

const TaskPage = () => {
  // --- 1. Get tasks and the 'fetch' action ---
  const { tasks, fetchTasks } = useTaskStore((state) => state);
  
  // --- 2. State for Modals, View, and new Date ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [view, setView] = useState('list');
  const [selectedDate, setSelectedDate] = useState(null); // For calendar click

  // --- 3. Fetch tasks when page loads ---
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Filter tasks (no change)
  const todayTasks = tasks.filter((task) => task.status === 'Today');
  const upcomingTasks = tasks.filter((task) => task.status === 'Upcoming');
  const completedTasks = tasks.filter((task) => task.status === 'Completed');

  // Button style helper (no change)
  const getButtonClass = (buttonView) => {
    return `p-2 rounded-lg ${
      view === buttonView
        ? 'bg-primary text-white'
        : 'bg-glass-bg text-white/70 hover:bg-white/20'
    }`;
  };
  
  // --- 4. NEW: Handler for calendar date click ---
  const handleDateClick = (clickInfo) => {
    // 'clickInfo.dateStr' is 'YYYY-MM-DD'
    setSelectedDate(clickInfo.dateStr); 
    setIsModalOpen(true); // Open the modal
  };

  // --- 5. NEW: Handler for "Add Task" button click ---
  const handleAddTaskClick = () => {
    setSelectedDate(null); // Make sure no date is pre-selected
    setIsModalOpen(true);
  };
  
  // --- 6. NEW: Handler for closing the modal ---
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedDate(null); // Always clear the selected date
  };

  return (
    <div className="p-8 md:p-12 h-full text-white">
      {/* --- 1. Header --- */}
      <motion.header
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center md:justify-between mb-10"
      >
        <div>
          <h1 className="text-4xl font-bold text-white mb-4">Task Planner</h1>
          <p className="text-lg text-white/60">
            Organize your tasks and stay on track.
          </p>
        </div>
        
        {/* View Toggle Buttons (no change) */}
        <div className="flex items-center gap-4 mt-4 md:mt-0">
          <div className="flex items-center bg-black/20 rounded-lg p-1">
            <button 
              onClick={() => setView('list')} 
              className={getButtonClass('list')}
              title="List View"
            >
              <HiOutlineViewList className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setView('calendar')} 
              className={getButtonClass('calendar')}
              title="Calendar View"
            >
              <HiOutlineCalendar className="w-5 h-5" />
            </button>
          </div>
          
          {/* --- 7. UPDATED: Add Task Button --- */}
          <button
            onClick={handleAddTaskClick} // Use new handler
            className="flex items-center gap-2 bg-primary hover:bg-secondary text-white font-bold py-3 px-5 rounded-lg shadow-lg transition duration-300"
          >
            <HiPlus className="w-5 h-5" />
            <span>Add Task</span>
          </button>
        </div>
      </motion.header>

      {/* --- 8. Conditional Content --- */}
      {view === 'list' ? (
        // List View (Your existing columns)
        <motion.div 
          key="list-view"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8"
        >
          <TaskColumn title="Today" tasks={todayTasks} status="Today" />
          <TaskColumn title="Upcoming" tasks={upcomingTasks} status="Upcoming" />
          <TaskColumn title="Completed" tasks={completedTasks} status="Completed" />
        </motion.div>
      ) : (
        // Calendar View (The new component)
        <motion.div
          key="calendar-view"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {/* --- 9. UPDATED: Pass the date click handler --- */}
          <TaskCalendar onDateClick={handleDateClick} />
        </motion.div>
      )}

      {/* --- 10. UPDATED: Modal --- */}
      <AddTaskModal
        isOpen={isModalOpen}
        onClose={handleCloseModal} // Use new handler
        defaultDate={selectedDate} // Pass the selected date
      />
    </div>
  );
};

export default TaskPage;