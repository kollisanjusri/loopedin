// client/src/store/taskStore.js
import { create } from 'zustand';
import axios from 'axios';
import { useAuthStore } from './authStore';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().user?.token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const useTaskStore = create((set) => ({
  tasks: [],
  loading: false,
  error: null,

  fetchTasks: async () => {
    set({ loading: true, error: null });
    try {
      const response = await api.get('/tasks');
      set({ tasks: response.data, loading: false });
    } catch (error) {
      set({ error: 'Failed to fetch tasks', loading: false });
    }
  },

  // --- THIS IS THE BUG FIX ---
  addTask: async (taskData) => {
    try {
      // 1. Send new task to server
      const response = await api.post('/tasks', taskData);
      
      // 2. Add the *new task from the server* to our local state
      // This instantly updates the UI, fixing the bug.
      set((state) => ({
        tasks: [...state.tasks, response.data],
      }));
    } catch (error) {
      set({ error: 'Failed to add task' });
    }
  },

  updateTask: async (id, updates) => {
    try {
      const response = await api.put(`/tasks/${id}`, updates);
      set((state) => ({
        tasks: state.tasks.map((task) =>
          task._id === id ? response.data : task
        ),
      }));
    } catch (error) {
      set({ error: 'Failed to update task' });
    }
  },

  deleteTask: async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      set((state) => ({
        tasks: state.tasks.filter((task) => task._id !== id),
      }));
    } catch (error) {
      set({ error: 'Failed to delete task' });
    }
  },
}));