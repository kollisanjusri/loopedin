// client/src/store/authStore.js

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axios from 'axios';

// 1. --- Define our API URL ---
const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5001/api').replace(/\/+$/, '');
const API_URL = `${API_BASE_URL}/auth`;

// 2. --- Create an Axios instance for auth ---
// We'll create a separate one for auth actions
const authApi = axios.create({
  baseURL: API_URL,
});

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
          const response = await authApi.post('/login', { email, password });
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
          const response = await authApi.post('/register', { name, email, password });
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
        set({ user: null, isAuthenticated: false, error: null });
        // We'll clear other stores too (like tasks and notes) later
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
          // Set the token for this specific request
          const config = {
            headers: {
              Authorization: `Bearer ${user.token}`,
            },
          };
          
          // Build the update payload
          const payload = { name };
          if (password) { // Only add password if user provided one
            payload.password = password;
          }

          // Call the new PUT route
          const response = await authApi.put('/profile', payload, config);
          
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