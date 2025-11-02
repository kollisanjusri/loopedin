// server/models/Task.js
const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    title: {
      type: String,
      required: [true, 'Please add a title'],
    },
    status: {
      type: String,
      required: true,
      enum: ['Today', 'Upcoming', 'Completed'],
      default: 'Today',
    },
    dueDate: {
      type: Date,
      default: null,
    },
    // --- THIS IS THE NEW FIELD ---
    category: {
      type: String,
      enum: ['Personal', 'Work', 'Study'],
      default: 'Personal',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Task', TaskSchema);