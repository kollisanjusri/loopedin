// client/src/store/layoutStore.js

import { create } from 'zustand';
import { useChatStore } from './chatStore'; // We'll import the chat store

export const useLayoutStore = create((set) => ({
  // --- State ---
  isSidebarOpen: true,

  // --- Action ---
  toggleSidebar: () => {
    // When we toggle the sidebar, let's also exit full-screen chat
    useChatStore.getState().exitFullScreen();
    
    set((state) => ({
      isSidebarOpen: !state.isSidebarOpen,
    }));
  },
}));