// server/routes/taskRoutes.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const Task = require('../models/Task');
const {
  isPlainObject,
  isNonEmptyString,
  isValidObjectId,
  parseOptionalDate,
} = require('../utils/validation');

const ALLOWED_STATUSES = ['Today', 'Upcoming', 'Completed'];
const ALLOWED_CATEGORIES = ['Personal', 'Work', 'Study'];
const MAX_TITLE_LENGTH = 200;

// --- 1. GET all tasks (No change) ---
router.get('/', protect, async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user.id });
    return res.json(tasks);
  } catch (err) {
    console.error('Get tasks error:', err.message);
    return res.status(500).json({ message: 'Server error' });
  }
});

// --- 2. CREATE a new task (UPDATED) ---
router.post('/', protect, async (req, res) => {
  if (!isPlainObject(req.body)) {
    return res.status(400).json({ message: 'Invalid request body' });
  }

  const { title, status, dueDate, category } = req.body;

  if (!isNonEmptyString(title)) {
    return res.status(400).json({ message: 'Task title is required' });
  }

  const trimmedTitle = title.trim();
  if (trimmedTitle.length > MAX_TITLE_LENGTH) {
    return res.status(400).json({ message: `Task title must be at most ${MAX_TITLE_LENGTH} characters` });
  }

  if (status !== undefined && !ALLOWED_STATUSES.includes(status)) {
    return res.status(400).json({ message: 'Invalid task status' });
  }

  if (category !== undefined && !ALLOWED_CATEGORIES.includes(category)) {
    return res.status(400).json({ message: 'Invalid task category' });
  }

  const parsedDueDate = parseOptionalDate(dueDate);
  if (!parsedDueDate.valid) {
    return res.status(400).json({ message: 'Invalid due date' });
  }

  try {
    const task = new Task({
      user: req.user.id,
      title: trimmedTitle,
      status: status || 'Today',
      dueDate: parsedDueDate.value,
      category: category || 'Personal',
    });

    const createdTask = await task.save();
    return res.status(201).json(createdTask);
  } catch (err) {
    console.error('Create task error:', err.message);
    return res.status(500).json({ message: 'Server error' });
  }
});

// --- 3. UPDATE a task (No change) ---
router.put('/:id', protect, async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid task ID' });
  }

  if (!isPlainObject(req.body)) {
    return res.status(400).json({ message: 'Invalid request body' });
  }

  const { title, status, dueDate, category } = req.body;

  if (title !== undefined) {
    if (!isNonEmptyString(title)) {
      return res.status(400).json({ message: 'Task title cannot be empty' });
    }
    if (title.trim().length > MAX_TITLE_LENGTH) {
      return res.status(400).json({ message: `Task title must be at most ${MAX_TITLE_LENGTH} characters` });
    }
  }

  if (status !== undefined && !ALLOWED_STATUSES.includes(status)) {
    return res.status(400).json({ message: 'Invalid task status' });
  }

  if (category !== undefined && !ALLOWED_CATEGORIES.includes(category)) {
    return res.status(400).json({ message: 'Invalid task category' });
  }

  let parsedDueDate;
  if (dueDate !== undefined) {
    parsedDueDate = parseOptionalDate(dueDate);
    if (!parsedDueDate.valid) {
      return res.status(400).json({ message: 'Invalid due date' });
    }
  }

  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    if (task.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    if (title !== undefined) task.title = title.trim();
    if (status !== undefined) task.status = status;
    if (dueDate !== undefined) task.dueDate = parsedDueDate.value;
    if (category !== undefined) task.category = category;

    const updatedTask = await task.save();
    return res.json(updatedTask);
  } catch (err) {
    console.error('Update task error:', err.message);
    return res.status(500).json({ message: 'Server error' });
  }
});

// --- 4. DELETE a task (No change) ---
router.delete('/:id', protect, async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid task ID' });
  }

  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    if (task.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await task.deleteOne();
    return res.json({ message: 'Task removed' });
  } catch (err) {
    console.error('Delete task error:', err.message);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;