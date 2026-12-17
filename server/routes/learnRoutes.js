// server/routes/learnRoutes.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { learnLimiter } = require('../middleware/rateLimiters');
const { generateLearningContent } = require('../controllers/learnController');

// --- This creates the POST /api/learn endpoint ---
// We add 'protect' so only logged-in users can use it.
router.post('/', learnLimiter, protect, generateLearningContent);

module.exports = router;