// client/src/components/Tasks/TaskColumn.jsx

import React from 'react';
import { motion } from 'framer-motion';
import TaskItem from './TaskItem';

const TaskColumn = ({ title, tasks, status }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="bg-glass-bg backdrop-blur-lg border border-glass-border rounded-2xl p-4 flex flex-col"
    >
      {/* Column Title */}
      <h3 className="text-xl font-semibold text-white mb-6 pl-2">{title}</h3>

      {/* Task Items */}
      <div className="space-y-4">
        {tasks.length > 0 ? (
          tasks.map((task) => (
            <TaskItem key={task._id} task={task} />
          ))
        ) : (
          <p className="text-white/40 text-sm px-2">No tasks in this list.</p>
        )}
      </div>
    </motion.div>
  );
};

export default TaskColumn;