// client/src/pages/NotesPage.jsx

import React, { useEffect, useState } from 'react';
import { useNoteStore } from '../store/noteStore';
import NoteCard from '../components/Notes/NoteCard';
import { AnimatePresence, motion } from 'framer-motion';

const NotesPage = () => {
  // 1. Get state and actions from our store
  const { notes, fetchNotes, createNote, loading } = useNoteStore(
    (state) => state
  );

  // 2. State for our new note form
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteContent, setNewNoteContent] = useState('');

  // 3. Fetch notes when the page first loads
  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]); // Runs once on component mount

  // 4. Handle the form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newNoteTitle || !newNoteContent) {
      alert('Please fill in both a title and content for your note.');
      return;
    }
    
    // Call the action from our store
    createNote(newNoteTitle, newNoteContent);
    
    // Clear the form
    setNewNoteTitle('');
    setNewNoteContent('');
  };

  return (
    <div className="p-8 md:p-12 h-full text-white">
      {/* --- 1. Header --- */}
      <motion.header
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <h1 className="text-4xl font-bold text-white mb-4">Notes</h1>
        <p className="text-lg text-white/60">
          Capture your thoughts, ideas, and reminders.
        </p>
      </motion.header>

      {/* --- 2. New Note Form (in a card) --- */}
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-10"
      >
        <form
          onSubmit={handleSubmit}
          className="bg-glass-bg backdrop-blur-lg rounded-xl p-6 shadow-xl"
        >
          <h2 className="text-2xl font-semibold text-white mb-4">
            Create a New Note
          </h2>
          <div className="space-y-4">
            <input
              type="text"
              value={newNoteTitle}
              onChange={(e) => setNewNoteTitle(e.target.value)}
              placeholder="Note Title"
              className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-pastel-violet"
            />
            <textarea
              value={newNoteContent}
              onChange={(e) => setNewNoteContent(e.target.value)}
              placeholder="Start writing your note..."
              rows="4"
              className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-pastel-violet"
            />
            <button
              type="submit"
              className="w-full bg-primary hover:bg-secondary text-white font-bold py-3 px-6 rounded-lg shadow-lg transition duration-300"
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Save Note'}
            </button>
          </div>
        </form>
      </motion.div>

      {/* --- 3. Notes Grid --- */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <h2 className="text-3xl font-bold text-white mb-6">Your Notes</h2>
        {notes.length === 0 && !loading && (
          <p className="text-white/50 text-center text-lg">
            You haven't created any notes yet.
          </p>
        )}
        {loading && notes.length === 0 && (
          <p className="text-white/50 text-center text-lg">Loading notes...</p>
        )}
        
        {/* This grid shows 1 column, then 2, then 3, based on screen size */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {notes.map((note) => (
              <NoteCard key={note._id} note={note} />
            ))}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default NotesPage;