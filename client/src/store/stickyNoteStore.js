// client/src/store/stickyNoteStore.js

import { create } from 'zustand';
import {
  getActiveUserId,
  onUserChange,
  removeLegacyUserStorageKeys,
} from '../utils/userScopedStorage';

const STICKY_KEY_PREFIX = 'stickyNoteContent';

const getScopedStickyKey = (userId) =>
  userId ? `${STICKY_KEY_PREFIX}:${userId}` : null;

const readStickyContent = (userId) => {
  const key = getScopedStickyKey(userId);
  return key ? localStorage.getItem(key) || '' : '';
};

export const useStickyNoteStore = create((set) => ({
  // --- State ---
  isStickyOpen: false,
  content: readStickyContent(getActiveUserId()),

  // --- Actions ---
  toggleNote: () => {
    set((state) => ({ isStickyOpen: !state.isStickyOpen }));
  },

  setContent: (newContent) => {
    const key = getScopedStickyKey(getActiveUserId());
    if (key) {
      localStorage.setItem(key, newContent);
    }
    set({ content: newContent });
  },

  // --- THIS IS THE NEW ACTION ---
  clearContent: () => {
    const key = getScopedStickyKey(getActiveUserId());
    if (key) {
      localStorage.removeItem(key);
    }
    localStorage.removeItem(STICKY_KEY_PREFIX);
    set({ content: '' }); // Set state to empty
  },
}));

onUserChange((nextUserId) => {
  removeLegacyUserStorageKeys();
  useStickyNoteStore.setState({
    isStickyOpen: false,
    content: readStickyContent(nextUserId),
  });
});