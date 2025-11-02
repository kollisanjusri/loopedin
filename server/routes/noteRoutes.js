// server/routes/noteRoutes.js

const express = require('express');
const router = express.Router();
const Note = require('../models/Note'); // 1. Import our Note model
const { protect } = require('../middleware/authMiddleware'); // 2. Import our "bouncer"

// --- Route 1: Get all notes for a user ---
// @route   GET /api/notes
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    // Find all notes that belong to the logged-in user
    const notes = await Note.find({ user: req.user._id }).sort({ updatedAt: -1 });
    res.json(notes);
  } catch (error) {
    res.status(500).json({ message: `Server Error: ${error.message}` });
  }
});

// --- Route 2: Create a new note ---
// @route   POST /api/notes
// @access  Private
router.post('/', protect, async (req, res) => {
  const { title, content } = req.body;

  if (!title || !content) {
    return res.status(400).json({ message: 'Please add a title and content' });
  }

  try {
    const note = new Note({
      title,
      content,
      user: req.user._id, // Link the note to the user
    });

    const createdNote = await note.save();
    res.status(201).json(createdNote);
  } catch (error) {
    res.status(500).json({ message: `Server Error: ${error.message}` });
  }
});

// --- Route 3: Update a note (title, content, or pin status) ---
// @route   PUT /api/notes/:id
// @access  Private
router.put('/:id', protect, async (req, res) => {
  const { title, content, isPinned } = req.body;

  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    // Check if the note belongs to the user
    if (note.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    // Update the fields
    note.title = title || note.title;
    note.content = content || note.content;
    // We check 'isPinned' differently since it's a boolean
    if (isPinned !== undefined) {
      note.isPinned = isPinned;
    }

    const updatedNote = await note.save();
    res.json(updatedNote);
  } catch (error) {
    res.status(500).json({ message: `Server Error: ${error.message}` });
  }
});

// --- Route 4: Delete a note ---
// @route   DELETE /api/notes/:id
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    if (note.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await note.deleteOne();
    res.json({ message: 'Note removed' });
  } catch (error) {
    res.status(500).json({ message: `Server Error: ${error.message}` });
  }
});

module.exports = router;