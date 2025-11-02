// client/src/components/Tasks/TaskItem.jsx
import React from 'react';
import { useTaskStore } from '../../store/taskStore';
import { HiCheck, HiTrash, HiOutlineCalendar } from 'react-icons/hi';
import { format } from 'date-fns';

// --- NEW: Color helper ---
const getCategoryStyles = (category) => {
  switch (category) {
    case 'Work':
      return 'border-blue-400 bg-blue-400/10';
    case 'Study':
      return 'border-yellow-400 bg-yellow-400/10';
    case 'Personal':
    default:
      return 'border-green-400 bg-green-400/10';
  }
};

const TaskItem = ({ task }) => {
  const { deleteTask, updateTask } = useTaskStore((state) => state);

  const handleToggleComplete = () => {
    const newStatus = task.status === 'Completed' ? 'Today' : 'Completed';
    updateTask(task._id, { status: newStatus });
  };

  const isCompleted = task.status === 'Completed';

  // --- NEW: Get category styles ---
  const categoryStyles = getCategoryStyles(task.category);

  return (
    <div
      className={`
      p-4 rounded-xl border-l-4 shadow-lg
      transition-all duration-300
      ${
        isCompleted
          ? 'bg-gray-500/10 border-gray-500' // Completed style
          : `${categoryStyles} bg-opacity-10 hover:bg-opacity-20` // Style based on category
      }
    `}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <button
            onClick={handleToggleComplete}
            className={`
            flex-shrink-0 w-6 h-6 rounded-full border-2
            flex items-center justify-center transition-all
            ${
              isCompleted
                ? 'bg-gray-500 border-gray-500'
                : 'border-pastel-violet hover:bg-pastel-violet/30'
            }
          `}
          >
            {isCompleted && <HiCheck className="w-4 h-4 text-white" />}
          </button>
          <div className="flex-1">
            <p
              className={`
              font-medium text-white
              ${isCompleted ? 'line-through text-white/60' : ''}
            `}
            >
              {task.title}
            </p>
          </div>
        </div>

        <button
          onClick={() => deleteTask(task._id)}
          className="ml-4 flex-shrink-0 text-white/50 hover:text-red-400"
        >
          <HiTrash className="w-5 h-5" />
        </button>
      </div>

      <div className="flex items-center justify-between mt-3 pl-9">
        {/* Due Date */}
        {task.dueDate ? (
          <div className="flex items-center gap-2">
            <HiOutlineCalendar className="w-4 h-4 text-white/50" />
            <span className="text-sm text-white/60">
              {format(new Date(task.dueDate), 'MMM d, yyyy')}
            </span>
          </div>
        ) : (
          <div /> // Empty div to keep alignment
        )}

        {/* --- NEW: Category Tag --- */}
        {!isCompleted && (
          <span className="text-xs font-medium text-white/60 px-2 py-0.5 rounded-full bg-white/10">
            {task.category}
          </span>
        )}
      </div>
    </div>
  );
};

export default TaskItem;