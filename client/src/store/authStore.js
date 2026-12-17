// client/src/store/authStore.js

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api, { registerAuthHandlers } from '../utils/api';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      // --- 1. STATE ---
      user: null, // Holds user data { _id, name, email, token }
      isAuthenticated: false,
      error: null,
      loading: false,

      // --- 2. ACTIONS ---

      // Login User
      login: async (email, password) => {
        set({ loading: true, error: null });
        try {
          const response = await api.post('/auth/login', { email, password });
          const user = response.data;

          set({ user, isAuthenticated: true, loading: false });
          return true; // Success
        } catch (error) {
          const message =
            error.response?.data?.message || 'Invalid email or password';
          set({ error: message, loading: false });
          return false; // Failure
        }
      },

      // Signup User
      signup: async (name, email, password) => {
        set({ loading: true, error: null });
        try {
          const response = await api.post('/auth/register', { name, email, password });
          const user = response.data;

          set({ user, isAuthenticated: true, loading: false });
          return true; // Success
        } catch (error) {
          const message = error.response?.data?.message || 'Failed to create account';
          set({ error: message, loading: false });
          return false; // Failure
        }
      },

      // Logout User
      logout: () => {
        localStorage.removeItem('chat-history');
        localStorage.removeItem('learning-history');
        localStorage.removeItem('stickyNoteContent');
        set({ user: null, isAuthenticated: false, error: null });
      },

      // 3. --- THIS IS THE NEW ACTION ---
      updateProfile: async (name, password) => {
        set({ loading: true, error: null });
        const { user } = get(); // Get current user state

        if (!user || !user.token) {
          set({ error: 'Not authorized', loading: false });
          return false;
        }

        try {
          // Build the update payload
          const payload = { name };
          if (password) { // Only add password if user provided one
            payload.password = password;
          }

          // Call the new PUT route (token is attached by api interceptor)
          const response = await api.put('/auth/profile', payload);

          // Update the user state with the new info (including new token)
          set({ user: response.data, loading: false });
          return true; // Success

        } catch (error) {
          const message = error.response?.data?.message || 'Failed to update profile';
          set({ error: message, loading: false });
          return false; // Failure
        }
      },

      // Clear any pending errors
      clearError: () => {
        set({ error: null });
      },
    }),
    {
      name: 'auth-storage', // Name for local storage
    }
  )
);

registerAuthHandlers({
  getToken: () => useAuthStore.getState().user?.token || null,
  logout: () => useAuthStore.getState().logout(),
});