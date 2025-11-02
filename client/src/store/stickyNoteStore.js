// client/src/store/stickyNoteStore.js

import { create } from 'zustand';

export const useStickyNoteStore = create((set) => ({
  // --- State ---
  isStickyOpen: false,
  content: localStorage.getItem('stickyNoteContent') || '',

  // --- Actions ---
  toggleNote: () => {
    set((state) => ({ isStickyOpen: !state.isStickyOpen }));
  },

  setContent: (newContent) => {
    localStorage.setItem('stickyNoteContent', newContent);
    set({ content: newContent });
  },

  // --- THIS IS THE NEW ACTION ---
  clearContent: () => {
    localStorage.removeItem('stickyNoteContent'); // Remove from storage
    set({ content: '' }); // Set state to empty
  },
}));