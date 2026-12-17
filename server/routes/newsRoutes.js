// server/routes/newsRoutes.js

const express = require('express');
const router = express.Router();
const axios = require('axios'); // We need axios to call the external API
const { protect } = require('../middleware/authMiddleware'); // Our bouncer
const { newsLimiter } = require('../middleware/rateLimiters');

const NEWSAPI_TOP_HEADLINES_URL = 'https://newsapi.org/v2/top-headlines';
const NEWS_CATEGORIES = ['technology', 'business'];

// @route   GET /api/news
// @access  Private
router.get('/', newsLimiter, protect, async (req, res) => {
  try {
    const apiKey = process.env.NEWS_API_KEY?.trim();
    if (!apiKey) {
      return res.status(500).json({ message: 'News API key not configured' });
    }

    const responses = await Promise.all(
      NEWS_CATEGORIES.map((category) =>
        axios.get(NEWSAPI_TOP_HEADLINES_URL, {
          headers: { 'X-Api-Key': apiKey },
          params: {
            language: 'en',
            category,
            pageSize: 15,
          },
        })
      )
    );

    const seenUrls = new Set();
    const articles = responses
      .flatMap((r) => r.data?.articles || [])
      .filter((article) => {
        if (!article.title || article.title === '[Removed]' || !article.url) {
          return false;
        }
        if (seenUrls.has(article.url)) {
          return false;
        }
        seenUrls.add(article.url);
        return true;
      })
      .sort((a, b) => new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0))
      .map((article) => ({
        article_id: article.url,
        title: article.title,
        link: article.url,
        image_url: article.urlToImage || null,
        source_id: article.source?.name || article.source?.id || 'News Source',
        pubDate: article.publishedAt,
        description: article.description || null,
      }));

    res.json(articles);
  } catch (error) {
    const status = error.response?.status;
    if (status === 401) {
      console.error('News API authentication failed (401 Unauthorized)');
      return res.status(401).json({ message: 'Invalid or unauthorized News API key' });
    }
    console.error('Error fetching news:', error.message);
    res.status(500).json({ message: 'Failed to fetch news' });
  }
});

module.exports = router;