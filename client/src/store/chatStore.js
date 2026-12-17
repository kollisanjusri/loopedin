// client/src/store/chatStore.js

import { create } from 'zustand';
import { persist } from 'zustand/middleware'; // --- 1. Import the 'persist' middleware ---
import api from '../utils/api';
import {
  createUserScopedStorage,
  onUserChange,
  removeLegacyUserStorageKeys,
} from '../utils/userScopedStorage';

// --- 2. Define our default (empty) state ---
const defaultMessages = [
  {
    sender: 'bot',
    text: "Hi! I'm your AI assistant. Ask me anything about your tasks or notes!",
  },
];

// --- 3. Wrap our 'create' function in 'persist' ---
export const useChatStore = create(
  persist(
    (set) => ({
      // --- State ---
      isChatOpen: false,
      isFullScreen: false,
      isLoading: false, 
      messages: defaultMessages, // Load the default messages

      // --- Actions ---
      toggleChat: () => {
        set((state) => {
          const newIsChatOpen = !state.isChatOpen;
          return {
            isChatOpen: newIsChatOpen,
            isFullScreen: newIsChatOpen ? state.isFullScreen : false 
          };
        });
      },

      toggleFullScreen: () => {
        set((state) => ({ isFullScreen: !state.isFullScreen }));
      },
      
      exitFullScreen: () => {
        set({ isFullScreen: false });
      },

      // --- This action is now much simpler ---
      clearChat: () => {
        set({ messages: defaultMessages });
      },

      addMessage: async (userText) => {
        const userMessage = { sender: 'user', text: userText };
        
        // --- 4. Just update the state. 'persist' will save it. ---
        // (All manual localStorage.setItem calls are GONE)
        set((state) => ({
          messages: [...state.messages, userMessage],
          isLoading: true,
        }));

        try {
          const response = await api.post('/chat', { message: userText });
          const botMessage = {
            sender: 'bot',
            text: response.data.reply,
          };
          
          set((state) => ({
            messages: [...state.messages, botMessage],
            isLoading: false,
          }));
        } catch (error) {
          console.error('AI Chat Error:', error);
          const errorMessage = {
            sender: 'bot',
            text: 'Sorry, I seem to be having trouble connecting. Please try again in a moment.',
          };
          
          set((state) => ({
            messages: [...state.messages, errorMessage],
            isLoading: false,
          }));
        }
      },
    }),
    {
      // --- 5. Configuration for 'persist' ---
      name: 'chat-history', // Scoped per user via createUserScopedStorage
      storage: createUserScopedStorage(),
      partialize: (state) => ({ messages: state.messages }), // Only save the 'messages' array
      merge: (persistedState, currentState) => ({
        ...currentState,
        isChatOpen: false,
        isFullScreen: false,
        isLoading: false,
        messages: persistedState?.messages ?? defaultMessages,
      }),
    }
  )
);

onUserChange((nextUserId) => {
  removeLegacyUserStorageKeys();
  if (!nextUserId) {
    useChatStore.setState({
      isChatOpen: false,
      isFullScreen: false,
      isLoading: false,
      messages: defaultMessages,
    });
    return;
  }
  void useChatStore.persist.rehydrate();
});