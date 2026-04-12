// client/src/store/noteStore.js

import { create } from 'zustand';
import axios from 'axios';
import { useAuthStore } from './authStore'; // We need this to get the user's token

// We create a new Axios instance for our notes API
// (This is identical to the one in taskStore)
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// This "interceptor" automatically adds the token to *every* request
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().user?.token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// --- This is our new note store ---
export const useNoteStore = create((set) => ({
  // --- 1. State ---
  notes: [],
  loading: false,
  error: null,

  // --- 2. Actions ---

  // Action to fetch all notes
  fetchNotes: async () => {
    set({ loading: true, error: null });
    try {
      const response = await api.get('/notes');
      set({ notes: response.data, loading: false });
    } catch (error) {
      set({ error: error.response?.data?.message || 'Error fetching notes', loading: false });
    }
  },

  // Action to create a new note
  createNote: async (title, content) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/notes', { title, content });
      // Add the new note to the beginning of the array
      set((state) => ({
        notes: [response.data, ...state.notes],
        loading: false,
      }));
      return response.data; // Return the new note (this will be handy)
    } catch (error) {
      set({ error: error.response?.data?.message || 'Error creating note', loading: false });
    }
  },

  // Action to update a note (content, title, or pin)
  updateNote: async (id, updates) => {
    try {
      const response = await api.put(`/notes/${id}`, updates);
      // Find the note and replace it with the updated version
      set((state) => ({
        notes: state.notes.map((note) =>
          note._id === id ? response.data : note
        ),
      }));
    } catch (error) {
      console.error('Update Note Error:', error);
      set({ error: error.response?.data?.message || 'Error updating note' });
    }
  },

  // Action to delete a note
  deleteNote: async (id) => {
    try {
      await api.delete(`/notes/${id}`);
      // Filter the array to remove the deleted note
      set((state) => ({
        notes: state.notes.filter((note) => note._id !== id),
      }));
    } catch (error) {
      console.error('Delete Note Error:', error);
      set({ error: error.response?.data?.message || 'Error deleting note' });
    }
  },
}));