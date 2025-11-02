// server/models/Note.js

const mongoose = require('mongoose');

const noteSchema = mongoose.Schema(
  {
    // Link to the user who owns the note
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    title: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    // This is for our dashboard "Pinned Notes" card
    isPinned: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true, // Adds 'createdAt' and 'updatedAt'
  }
);

const Note = mongoose.model('Note', noteSchema);

module.exports = Note;