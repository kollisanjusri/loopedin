// client/src/components/Layout/AuthLayout.jsx

import React from 'react';
import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  HiOutlineCheckCircle,
  HiOutlinePencilAlt,
  HiOutlineSparkles,
  HiOutlineCalendar,
  HiOutlineNewspaper,
  HiOutlineAcademicCap,
} from 'react-icons/hi';

// Feature list data
const features = [
  { icon: <HiOutlineSparkles className="w-5 h-5 text-fuchsia-400" />, text: "AI Assistant" },
  { icon: <HiOutlineCheckCircle className="w-5 h-5 text-green-400" />, text: "Task Planner" },
  { icon: <HiOutlinePencilAlt className="w-5 h-5 text-yellow-400" />, text: "Smart Notes" },
  { icon: <HiOutlineCalendar className="w-5 h-5 text-blue-400" />, text: "Calendar View" },
  { icon: <HiOutlineNewspaper className="w-5 h-5 text-blue-400" />, text: "Daily News Loop" },
  { icon: <HiOutlineAcademicCap className="w-5 h-5 text-fuchsia-400" />, text: "Resource Hub" },
];

// Animation variants (unchanged)
const listVariants = {
  visible: { transition: { staggerChildren: 0.1 } },
  hidden: {},
};
const itemVariants = {
  visible: { opacity: 1, x: 0 },
  hidden: { opacity: 0, x: -20 },
};

const AuthLayout = () => {
  return (
    // Main container (unchanged)
    <div className="flex min-h-screen bg-[#0f002b] text-white">
      
      {/* --- 1. LEFT SIDE (Branding & Features) --- */}
      <motion.div
        initial={{ x: '-100%' }}
        animate={{ x: '0%' }}
        transition={{ type: 'tween', ease: 'easeInOut', duration: 0.8 }}
        className="hidden lg:flex w-1/2 bg-gradient-to-br from-pastel-violet to-deep-indigo items-center justify-center p-12 flex-col relative overflow-hidden"
      >
        <img
          src="/logo-main.png"
          alt="LoopedIn Logo"
          className="w-80 mb-6 z-10"
        />
        {/* --- UPDATED: Text color changed to dark gray --- */}
        <h2 className="text-2xl font-bold text-gray-900 mb-6 z-10">
          All your tools. All in one place.
        </h2>
        
        {/* Animated Feature List */}
        <motion.div 
          className="grid grid-cols-2 gap-x-6 gap-y-4 z-10"
          initial="hidden"
          animate="visible"
          variants={listVariants}
        >
          {features.map((feature) => (
            <motion.div variants={itemVariants} key={feature.text} className="flex items-center space-x-3">
              {feature.icon}
              {/* --- UPDATED: Text color changed to dark gray --- */}
              <span className="text-gray-900 font-semibold">{feature.text}</span>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>

      {/* --- 2. RIGHT SIDE (Form) --- */}
      {/* This panel is unchanged and still uses the glass card */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 25, delay: 0.3 }}
          className="w-full max-w-md bg-glass-bg backdrop-blur-lg border border-fuchsia-400/30 rounded-2xl shadow-xl p-8 md:p-12"
        >
          <Outlet />
        </motion.div>
      </div>
    </div>
  );
};

export default AuthLayout;