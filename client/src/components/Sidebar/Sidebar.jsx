// client/src/components/Sidebar/Sidebar.jsx

import React from 'react';
import { NavLink, useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useLayoutStore } from '../../store/layoutStore'; 
import { useStickyNoteStore } from '../../store/stickyNoteStore';
import { usePomodoroStore } from '../../store/pomodoroStore'; // --- 1. Import Pomodoro Store ---
import { motion } from 'framer-motion';
import {
  HiOutlineHome,
  HiOutlineCheckCircle,
  HiOutlinePencilAlt,
  HiOutlineSparkles,
  HiOutlineNewspaper,
  HiOutlineUser,
  HiOutlineLogout,
  HiOutlineAcademicCap,
  HiOutlineChevronLeft,
  HiOutlineClipboardList,
  HiOutlineClock, // --- 2. Import New Icon ---
} from 'react-icons/hi';

const Sidebar = () => {
  const { user, logout } = useAuthStore((state) => state);
  const navigate = useNavigate();
  const { isSidebarOpen, toggleSidebar } = useLayoutStore((state) => state);
  const toggleStickyNote = useStickyNoteStore((state) => state.toggleNote);
  
  // --- 3. Get the action from the pomodoro store ---
  const togglePomodoroTimer = usePomodoroStore((state) => state.toggleTimer);

  const handleLogout = () => {
    logout(); 
    navigate('/login'); 
  };

  const linkClass = ({ isActive }) =>
    `flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
      isActive
        ? 'bg-fuchsia-500/20 text-fuchsia-400 font-medium' 
        : 'text-white/60 hover:bg-white/10 hover:text-white'
    }`;
  
  const buttonLinkClass = `w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-white/60 hover:bg-white/10 hover:text-white transition-all duration-200 cursor-pointer`;

  return (
    <motion.aside
      initial={false}
      animate={{ x: isSidebarOpen ? '0%' : '-100%' }}
      transition={{ type: 'tween', ease: 'easeInOut', duration: 0.3 }}
      className="fixed top-0 left-0 w-64 h-full bg-gray-900 border-r border-fuchsia-400/50 shadow-xl z-30 flex flex-col"
    >
      
      <div className="flex items-center justify-between h-24 border-b border-fuchsia-400/30 px-4">
        <Link to="/" className="flex flex-col items-center">
          <img src="/logo-main.png" alt="LoopedIn Logo" className="w-48" />
        </Link>
        <button 
          onClick={toggleSidebar}
          className="text-white/60 hover:text-white p-2 rounded-full hover:bg-white/10"
        >
          <HiOutlineChevronLeft className="w-6 h-6" />
        </button>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {/* ... other NavLinks ... */}
        <NavLink to="/" end className={linkClass}>
          <HiOutlineHome className="w-5 h-5" />
          <span>Home</span>
        </NavLink>
        <NavLink to="/tasks" className={linkClass}>
          <HiOutlineCheckCircle className="w-5 h-5" />
          <span>Task Planner</span>
        </NavLink>
        <NavLink to="/notes" className={linkClass}>
          <HiOutlinePencilAlt className="w-5 h-5" /> 
          <span>Notes</span>
        </NavLink>
        <NavLink to="/learn" className={linkClass}>
          <HiOutlineSparkles className="w-5 h-5" />
          <span>Learning Zone</span>
        </NavLink>
        <NavLink to="/news" className={linkClass}>
          <HiOutlineNewspaper className="w-5 h-5" />
          <span>Daily Loop</span>
        </NavLink>
        <NavLink to="/resources" className={linkClass}>
          <HiOutlineAcademicCap className="w-5 h-5" />
          <span>Resource Hub</span>
        </NavLink>
        
        {/* --- 4. Add the new buttons --- */}
        <button onClick={toggleStickyNote} className={buttonLinkClass}>
          <HiOutlineClipboardList className="w-5 h-5" />
          <span>Sticky Note</span>
        </button>
        <button onClick={togglePomodoroTimer} className={buttonLinkClass}>
          <HiOutlineClock className="w-5 h-5" />
          <span>Pomodoro Timer</span>
        </button>
      </nav>

      {/* User Profile & Logout Section */}
      <div className="p-4 border-t border-fuchsia-400/30">
        <NavLink
          to="/profile"
          className="flex items-center w-full space-x-3 px-4 py-3 rounded-lg text-white/70 hover:bg-white/10 hover:text-white transition-all duration-200"
        >
          <HiOutlineUser className="w-5 h-5" />
          <span>{user?.name || 'Profile'}</span>
        </NavLink>
        <button
          onClick={handleLogout}
          className="flex items-center w-full space-x-3 px-4 py-3 rounded-lg text-red-400/70 hover:bg-red-500/20 hover:text-red-400 transition-all duration-200"
        >
          <HiOutlineLogout className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </motion.aside>
  );
};

export default Sidebar;