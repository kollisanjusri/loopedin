// server/routes/taskRoutes.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const Task = require('../models/Task');

// --- 1. GET all tasks (No change) ---
router.get('/', protect, async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user.id });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// --- 2. CREATE a new task (UPDATED) ---
router.post('/', protect, async (req, res) => {
  try {
    const { title, status, dueDate, category } = req.body; // <-- category added

    const task = new Task({
      user: req.user.id,
      title,
      status,
      dueDate: dueDate || null,
      category, // <-- category added
    });

    const createdTask = await task.save();
    res.status(201).json(createdTask);
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// --- 3. UPDATE a task (No change) ---
router.put('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    if (task.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    task.title = req.body.title || task.title;
    task.status = req.body.status || task.status;
    task.dueDate = req.body.dueDate === undefined ? task.dueDate : req.body.dueDate;
    task.category = req.body.category || task.category; // <-- Let's add this
    
    const updatedTask = await task.save();
    res.json(updatedTask);
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// --- 4. DELETE a task (No change) ---
router.delete('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    if (task.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await task.deleteOne();
    res.json({ message: 'Task removed' });
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
});

module.exports = router;