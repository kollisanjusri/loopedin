// client/src/pages/DailyLoopPage.jsx

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { useAuthStore } from '../store/authStore';
import { format } from 'date-fns';

// Create an Axios instance that *always* includes our auth token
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

// This is a small component for a single news article
const ArticleCard = ({ article, index }) => {
  // Fallback image if an article doesn't have one
  const imageUrl = article.image_url || null; // Use null if no image

  // Format the publication date
  const pubDate = article.pubDate
    ? format(new Date(article.pubDate), 'MMM d, yyyy')
    : 'No date';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }} // Stagger animation
      className="bg-glass-bg backdrop-blur-lg border border-glass-border rounded-2xl shadow-xl overflow-hidden flex flex-col"
    >
      {/* Only show image tag if imageUrl exists */}
      {imageUrl && (
        <img src={imageUrl} alt={article.title} className="w-full h-48 object-cover" />
      )}
      
      <div className="p-5 flex flex-col flex-1">
        <span className="text-sm text-pastel-violet mb-2 uppercase tracking-wider">{article.source_id || 'News Source'}</span>
        <h3 className="text-xl font-semibold text-white mb-3 flex-1">
          {article.title}
        </h3>
        <p className="text-white/60 text-sm mb-4">
          {pubDate}
        </p>
        <a
          href={article.link}
          target="_blank" // Opens in a new tab
          rel="noopener noreferrer" // Security best practice
          className="mt-auto inline-block text-center bg-primary hover:bg-secondary text-white font-bold py-2 px-4 rounded-lg shadow-lg transition duration-300"
        >
          Read Full Article
        </a>
      </div>
    </motion.div>
  );
};

// This is the main page component
const DailyLoopPage = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch news when the page loads
  useEffect(() => {
    const fetchNews = async () => {
      try {
        setLoading(true);
        const response = await api.get('/news');
        // Filter out articles that don't have a title or link
        const validArticles = response.data.filter(a => a.title && a.link);
        setArticles(validArticles);
        setError(null);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch news');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, []); // The empty array ensures this runs only once

  return (
    <div className="p-8 md:p-12 h-full text-white">
      {/* --- 1. Header --- */}
      <motion.header
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <h1 className="text-4xl font-bold text-white mb-4">Daily Loop</h1>
        <p className="text-lg text-white/60">
          Your daily feed of tech and business news.
        </p>
      </motion.header>

      {/* --- 2. News Grid --- */}
      <div>
        {loading && (
          <p className="text-center text-lg text-white/70">Loading news...</p>
        )}
        {error && (
          <p className="text-center text-lg text-red-400">{error}</p>
        )}
        {!loading && !error && (
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            initial="hidden"
            animate="visible"
            variants={{
              visible: { transition: { staggerChildren: 0.05 } }
            }}
          >
            {articles.map((article, index) => (
              <ArticleCard key={article.article_id || index} article={article} index={index} />
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default DailyLoopPage;