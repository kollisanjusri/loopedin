// client/src/components/Layout/MainLayout.jsx

import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../Sidebar/Sidebar';
import AiAssistant from '../Chat/AiAssistant';
import StickyNote from '../StickyNote/StickyNote';
import PomodoroTimer from '../PomodoroTimer/PomodoroTimer'; // --- 1. Import Pomodoro Timer ---
import { useLayoutStore } from '../../store/layoutStore';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineMenu } from 'react-icons/hi';

const MainLayout = () => {
  const { isSidebarOpen, toggleSidebar } = useLayoutStore((state) => state);

  return (
    <div className="flex min-h-screen bg-[#0f002b]">
      <Sidebar />

      <AnimatePresence>
        {!isSidebarOpen && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={toggleSidebar}
            className="fixed top-6 left-6 z-20 p-2 bg-glass-bg backdrop-blur-lg rounded-full text-white shadow-lg"
          >
            <HiOutlineMenu className="w-6 h-6" />
          </motion.button>
        )}
      </AnimatePresence>

      <main 
        className={`
          flex-1 h-full overflow-y-auto 
          transition-all duration-300 ease-in-out
          ${isSidebarOpen ? 'pl-64' : 'pl-0'}
        `}
      >
        <Outlet />
      </main>
      
      {/* --- 2. Add the Pomodoro Timer here --- */}
      {/* It will float above the <main> content */}
      <StickyNote />
      <PomodoroTimer />
      <AiAssistant /> 
    </div>
  );
};

export default MainLayout;