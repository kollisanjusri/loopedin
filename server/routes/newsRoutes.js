// server/routes/newsRoutes.js

const express = require('express');
const router = express.Router();
const axios = require('axios'); // We need axios to call the external API
const { protect } = require('../middleware/authMiddleware'); // Our bouncer

// @route   GET /api/news
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const apiKey = process.env.NEWS_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ message: 'News API key not configured' });
    }

    // This is the URL for the NewsData.io API
    // We are searching for articles in English ('language=en')
    // in the 'technology' and 'business' categories ('category=business,technology')
    const url = `https://newsdata.io/api/1/news?apikey=${apiKey}&language=en&category=business,technology`;

    const response = await axios.get(url);

    // Send the 'results' (the list of articles) back to our frontend
    res.json(response.data.results);
  } catch (error) {
    console.error('Error fetching news:', error.message);
    res.status(500).json({ message: 'Failed to fetch news' });
  }
});

module.exports = router;