// client/src/components/Notes/NoteCard.jsx

import React from 'react';
import { motion } from 'framer-motion';
import { useNoteStore } from '../../store/noteStore';
// --- THIS IS THE CORRECTED IMPORT ---
import { HiOutlineTrash, HiOutlineBookmark } from 'react-icons/hi';
import { format } from 'date-fns'; 

const NoteCard = ({ note }) => {
  const { updateNote, deleteNote } = useNoteStore((state) => ({
    updateNote: state.updateNote,
    deleteNote: state.deleteNote,
  }));

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      deleteNote(note._id);
    }
  };

  // Handler for the pin/bookmark button
  const handleTogglePin = () => {
    updateNote(note._id, { isPinned: !note.isPinned });
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      className="bg-glass-bg backdrop-blur-lg border border-glass-border rounded-2xl shadow-xl p-6 h-full flex flex-col"
    >
      {/* 1. Note Header (Title and Pin Button) */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xl font-semibold text-white truncate">
          {note.title}
        </h3>
        <button
          onClick={handleTogglePin}
          title={note.isPinned ? 'Unpin from dashboard' : 'Pin to dashboard'}
          className={`
            p-1 rounded-full
            ${
              note.isPinned
                ? 'text-yellow-400 bg-yellow-400/20' // "Pinned" style
                : 'text-white/60 hover:text-white hover:bg-white/10' // Default style
            }
          `}
        >
          {/* --- THIS IS THE CORRECTED ICON --- */}
          <HiOutlineBookmark className="w-5 h-5" />
        </button>
      </div>

      {/* 2. Note Content */}
      <p className="text-white/80 whitespace-pre-wrap flex-1 mb-4">
        {note.content}
      </p>

      {/* 3. Note Footer (Date and Delete Button) */}
      <div className="flex items-center justify-between pt-3 border-t border-glass-border">
        <span className="text-xs text-white/50">
          {format(new Date(note.updatedAt), 'MMM d, yyyy')}
        </span>
        <button
          onClick={handleDelete}
          className="text-white/60 hover:text-red-400"
          title="Delete note"
        >
          <HiOutlineTrash className="w-5 h-5" />
        </button>
      </div>
    </motion.div>
  );
};

export default NoteCard;