// server/routes/noteRoutes.js

const express = require('express');
const router = express.Router();
const Note = require('../models/Note'); // 1. Import our Note model
const { protect } = require('../middleware/authMiddleware'); // 2. Import our "bouncer"
const {
  isPlainObject,
  isNonEmptyString,
  isValidObjectId,
} = require('../utils/validation');

const MAX_TITLE_LENGTH = 200;

// --- Route 1: Get all notes for a user ---
// @route   GET /api/notes
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    // Find all notes that belong to the logged-in user
    const notes = await Note.find({ user: req.user._id }).sort({ updatedAt: -1 });
    return res.json(notes);
  } catch (error) {
    console.error('Get notes error:', error.message);
    return res.status(500).json({ message: 'Server error' });
  }
});

// --- Route 2: Create a new note ---
// @route   POST /api/notes
// @access  Private
router.post('/', protect, async (req, res) => {
  if (!isPlainObject(req.body)) {
    return res.status(400).json({ message: 'Invalid request body' });
  }

  const { title, content, isPinned } = req.body;

  if (!isNonEmptyString(title) || !isNonEmptyString(content)) {
    return res.status(400).json({ message: 'Please add a title and content' });
  }

  const trimmedTitle = title.trim();
  if (trimmedTitle.length > MAX_TITLE_LENGTH) {
    return res.status(400).json({ message: `Note title must be at most ${MAX_TITLE_LENGTH} characters` });
  }

  if (isPinned !== undefined && typeof isPinned !== 'boolean') {
    return res.status(400).json({ message: 'isPinned must be a boolean' });
  }

  try {
    const note = new Note({
      title: trimmedTitle,
      content,
      isPinned: isPinned ?? false,
      user: req.user._id, // Link the note to the user
    });

    const createdNote = await note.save();
    return res.status(201).json(createdNote);
  } catch (error) {
    console.error('Create note error:', error.message);
    return res.status(500).json({ message: 'Server error' });
  }
});

// --- Route 3: Update a note (title, content, or pin status) ---
// @route   PUT /api/notes/:id
// @access  Private
router.put('/:id', protect, async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid note ID' });
  }

  if (!isPlainObject(req.body)) {
    return res.status(400).json({ message: 'Invalid request body' });
  }

  const { title, content, isPinned } = req.body;

  if (title !== undefined) {
    if (!isNonEmptyString(title)) {
      return res.status(400).json({ message: 'Note title cannot be empty' });
    }
    if (title.trim().length > MAX_TITLE_LENGTH) {
      return res.status(400).json({ message: `Note title must be at most ${MAX_TITLE_LENGTH} characters` });
    }
  }

  if (content !== undefined && !isNonEmptyString(content)) {
    return res.status(400).json({ message: 'Note content cannot be empty' });
  }

  if (isPinned !== undefined && typeof isPinned !== 'boolean') {
    return res.status(400).json({ message: 'isPinned must be a boolean' });
  }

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
    if (title !== undefined) note.title = title.trim();
    if (content !== undefined) note.content = content;
    if (isPinned !== undefined) note.isPinned = isPinned;

    const updatedNote = await note.save();
    return res.json(updatedNote);
  } catch (error) {
    console.error('Update note error:', error.message);
    return res.status(500).json({ message: 'Server error' });
  }
});

// --- Route 4: Delete a note ---
// @route   DELETE /api/notes/:id
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid note ID' });
  }

  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    if (note.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await note.deleteOne();
    return res.json({ message: 'Note removed' });
  } catch (error) {
    console.error('Delete note error:', error.message);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;