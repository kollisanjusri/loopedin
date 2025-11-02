// server/routes/learnRoutes.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { generateLearningContent } = require('../controllers/learnController');

// --- This creates the POST /api/learn endpoint ---
// We add 'protect' so only logged-in users can use it.
router.post('/', protect, generateLearningContent);

module.exports = router;