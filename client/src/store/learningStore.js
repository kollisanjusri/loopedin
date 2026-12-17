// client/src/store/learningStore.js

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  createUserScopedStorage,
  onUserChange,
  removeLegacyUserStorageKeys,
} from '../utils/userScopedStorage';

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
      name: 'learning-history', // Scoped per user via createUserScopedStorage
      storage: createUserScopedStorage(),
      partialize: (state) => ({ history: state.history }), // Only save the 'history' array
      merge: (persistedState, currentState) => ({
        ...currentState,
        history: persistedState?.history ?? [],
      }),
    }
  )
);

onUserChange((nextUserId) => {
  removeLegacyUserStorageKeys();
  if (!nextUserId) {
    useLearningStore.setState({ history: [] });
    return;
  }
  void useLearningStore.persist.rehydrate();
});