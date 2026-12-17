// client/src/utils/userScopedStorage.js

import { createJSONStorage } from 'zustand/middleware';
import { useAuthStore } from '../store/authStore';

export const LEGACY_USER_STORAGE_KEYS = [
  'chat-history',
  'learning-history',
  'stickyNoteContent',
];

export const getActiveUserId = () => useAuthStore.getState().user?._id || null;

export const removeLegacyUserStorageKeys = () => {
  LEGACY_USER_STORAGE_KEYS.forEach((key) => {
    localStorage.removeItem(key);
  });
};

/**
 * Subscribe to active user ID changes (login, logout, or direct account switch).
 */
export const onUserChange = (callback) =>
  useAuthStore.subscribe((state, prevState) => {
    const nextUserId = state.user?._id || null;
    const prevUserId = prevState.user?._id || null;
    if (nextUserId !== prevUserId) {
      callback(nextUserId, prevUserId);
    }
  });

/**
 * Zustand JSON storage scoped by the authenticated user's ID so persisted
 * client data is never shared across accounts.
 */
export const createUserScopedStorage = () =>
  createJSONStorage(() => ({
    getItem: (name) => {
      const userId = getActiveUserId();
      if (!userId) return null;
      return localStorage.getItem(`${name}:${userId}`);
    },
    setItem: (name, value) => {
      const userId = getActiveUserId();
      if (!userId) return;
      localStorage.setItem(`${name}:${userId}`, value);
    },
    removeItem: (name) => {
      const userId = getActiveUserId();
      if (userId) {
        localStorage.removeItem(`${name}:${userId}`);
      }
      localStorage.removeItem(name);
    },
  }));
