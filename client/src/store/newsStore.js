// client/src/store/newsStore.js

import { create } from 'zustand';
import api from '../utils/api';
import '../store/authStore';

export const useNewsStore = create((set) => ({
  // --- 1. State ---
  articles: [],
  loading: false,
  error: null,

  // --- 2. Actions ---
  fetchNews: async () => {
    set({ loading: true, error: null });
    try {
      const response = await api.get('/news');
      // Filter out articles that don't have a title or link
      const validArticles = response.data.filter(a => a.title && a.link);
      set({ articles: validArticles, loading: false });
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch news';
      set({ error: message, loading: false });
      console.error(err);
    }
  },
}));