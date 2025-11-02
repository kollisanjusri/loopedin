// client/src/components/Tasks/TaskCalendar.jsx

import React, { useMemo } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction'; // Needs 'interaction' for dateClick
import { useTaskStore } from '../../store/taskStore';
import { motion } from 'framer-motion';

// --- NEW: Accept 'onDateClick' as a prop ---
const TaskCalendar = ({ onDateClick }) => {
  const { tasks } = useTaskStore((state) => state);

  const events = useMemo(() => {
    return tasks
      .filter(task => task.dueDate) 
      .map(task => ({
        id: task._id,
        title: task.title,
        date: task.dueDate,
        color: task.status === 'Completed' ? '#10B981' : '#8B5CF6',
      }));
  }, [tasks]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-glass-bg backdrop-blur-lg border border-glass-border rounded-2xl shadow-xl p-6"
    >
      <FullCalendar
        plugins={[dayGridPlugin, interactionPlugin]} // Make sure 'interactionPlugin' is here
        initialView="dayGridMonth"
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,dayGridWeek',
        }}
        events={events}
        height="auto"
        editable={false}
        selectable={true}
        eventDisplay="block"
        
        // --- NEW: Handle a date click ---
        dateClick={onDateClick} 
      />
    </motion.div>
  );
};

export default TaskCalendar;