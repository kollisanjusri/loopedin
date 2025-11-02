// client/src/components/StickyNote/StickyNote.jsx

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStickyNoteStore } from '../../store/stickyNoteStore';
// --- 1. Import new "Refresh" icon ---
import { HiOutlineX, HiOutlineRefresh } from 'react-icons/hi'; 

const StickyNote = () => {
  // --- 2. Get the new 'clearContent' action ---
  const { isStickyOpen, content, setContent, toggleNote, clearContent } = useStickyNoteStore();

  return (
    <AnimatePresence>
      {isStickyOpen && (
        <motion.div
          // --- Drag & Animation ---
          drag
          dragMomentum={false} 
          dragConstraints={{ top: 10, left: 10, right: window.innerWidth - 250, bottom: window.innerHeight - 300 }}
          initial={{ opacity: 0, scale: 0.8, y: 100 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 100 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          
          // --- Styling (z-40) ---
          className="fixed bottom-24 left-10 w-64 h-72 bg-yellow-300 shadow-2xl rounded-lg z-40 flex flex-col"
        >
          {/* --- 1. Header (with Drag Handle) --- */}
          <div className="w-full h-8 bg-yellow-400 rounded-t-lg flex items-center justify-between px-2 cursor-move">
            <span className="text-sm font-semibold text-black/60">
              Quick Note
            </span>
            
            {/* --- 3. Button Container --- */}
            <div className="flex items-center space-x-1">
              {/* --- NEW "Clear" Button --- */}
              <button
                onClick={clearContent}
                title="Clear Note"
                className="text-black/60 hover:text-black"
              >
                <HiOutlineRefresh className="w-5 h-5" />
              </button>
              
              {/* --- "Close" Button --- */}
              <button
                onClick={toggleNote}
                title="Close Note"
                className="text-black/60 hover:text-black"
              >
                <HiOutlineX className="w-5 h-5" />
              </button>
            </div>
          </div>
          
          {/* --- 2. Text Area --- */}
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Type your note here..."
            className="flex-1 w-full p-3 bg-yellow-300 text-black placeholder-black/50 outline-none resize-none"
            style={{ fontFamily: '"Comic Sans MS", "Chalkboard SE", "Marker Felt", sans-serif' }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default StickyNote;