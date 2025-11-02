// client/src/components/Dashboard/DashboardCard.jsx

import React from 'react';
import { motion } from 'framer-motion';

const DashboardCard = ({ children, className = '' }) => {
  return (
    <motion.div
      whileHover={{ scale: 1.03, y: -5 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className={`
        bg-glass-bg backdrop-blur-lg 
        border border-glass-border 
        rounded-2xl shadow-xl 
        p-6 
        h-full
        ${className}
      `}
    >
      {children}
    </motion.div>
  );
};

export default DashboardCard;