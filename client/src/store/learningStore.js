// client/src/store/learningStore.js

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useLearningStore = create(
  persist(
    (set) => ({
      // --- State ---
      history: [], // This will hold all our lesson objects

      // --- Actions ---

      // Adds a new lesson to the top of the history
      addLesson: (lesson) => {
        set((state) => ({
          history: [lesson, ...state.history],
        }));
      },

      // Clears the entire history
      clearHistory: () => {
        set({ history: [] });
      },
    }),
    {
      // --- Config for localStorage ---
      name: 'learning-history', // The key in localStorage
      partialize: (state) => ({ history: state.history }), // Only save the 'history' array
    }
  )
);