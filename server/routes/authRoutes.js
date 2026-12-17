// server/routes/authRoutes.js

const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { protect } = require('../middleware/authMiddleware'); // 1. Import our bouncer
const { authLimiter } = require('../middleware/rateLimiters');
const {
  isPlainObject,
  isNonEmptyString,
  normalizeEmail,
  isValidEmail,
  escapeRegex,
} = require('../utils/validation');

const MIN_PASSWORD_LENGTH = 6;
const MAX_PASSWORD_LENGTH = 128;
const MAX_NAME_LENGTH = 100;

const findUserByEmailInsensitive = async (normalizedEmail) => {
  const exactMatch = await User.findOne({ email: normalizedEmail });
  if (exactMatch) {
    return exactMatch;
  }
  // Support legacy accounts whose emails were saved with mixed casing
  return User.findOne({
    email: { $regex: new RegExp(`^${escapeRegex(normalizedEmail)}$`, 'i') },
  });
};

// --- Route 1: Register a new user ---
// @route   POST /api/auth/register
// @access  Public
router.post('/register', authLimiter, async (req, res) => {
  if (!isPlainObject(req.body)) {
    return res.status(400).json({ message: 'Invalid request body' });
  }

  const { name, email, password } = req.body;

  if (!isNonEmptyString(name) || !isNonEmptyString(email) || typeof password !== 'string' || password.length === 0) {
    return res.status(400).json({ message: 'Name, email, and password are required' });
  }

  const trimmedName = name.trim();
  if (trimmedName.length > MAX_NAME_LENGTH) {
    return res.status(400).json({ message: `Name must be at most ${MAX_NAME_LENGTH} characters` });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({ message: 'Please provide a valid email address' });
  }

  if (password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
    return res.status(400).json({
      message: `Password must be between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters`,
    });
  }

  const normalizedEmail = normalizeEmail(email);

  try {
    const existingUser = await findUserByEmailInsensitive(normalizedEmail);
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = new User({
      name: trimmedName,
      email: normalizedEmail,
      password,
    });

    await user.save();

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: '30d',
    });

    return res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token,
    });
  } catch (error) {
    console.error('Register error:', error.message);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'User already exists' });
    }
    return res.status(500).json({ message: 'Server error' });
  }
});

// --- Route 2: Login a user ---
// @route   POST /api/auth/login
// @access  Public
router.post('/login', authLimiter, async (req, res) => {
  if (!isPlainObject(req.body)) {
    return res.status(400).json({ message: 'Invalid request body' });
  }

  const { email, password } = req.body;

  if (!isNonEmptyString(email) || typeof password !== 'string' || password.length === 0) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({ message: 'Please provide a valid email address' });
  }

  const normalizedEmail = normalizeEmail(email);

  try {
    const user = await findUserByEmailInsensitive(normalizedEmail);
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: '30d',
    });

    return res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token,
    });
  } catch (error) {
    console.error('Login error:', error.message);
    return res.status(500).json({ message: 'Server error' });
  }
});

// --- 3. THIS IS THE NEW ROUTE ---
// @route   PUT /api/auth/profile
// @access  Private
router.put('/profile', protect, async (req, res) => {
  if (!isPlainObject(req.body)) {
    return res.status(400).json({ message: 'Invalid request body' });
  }

  const { name, password } = req.body;

  if (name === undefined && password === undefined) {
    return res.status(400).json({ message: 'No valid profile fields provided' });
  }

  if (name !== undefined) {
    if (!isNonEmptyString(name)) {
      return res.status(400).json({ message: 'Name cannot be empty' });
    }
    if (name.trim().length > MAX_NAME_LENGTH) {
      return res.status(400).json({ message: `Name must be at most ${MAX_NAME_LENGTH} characters` });
    }
  }

  if (password !== undefined) {
    if (typeof password !== 'string') {
      return res.status(400).json({ message: 'Invalid password format' });
    }
    if (password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
      return res.status(400).json({
        message: `Password must be between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters`,
      });
    }
  }

  try {
    // 1. Find the user by their ID (from the 'protect' bouncer)
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // 2. Update their name if they provided a new one
    if (name !== undefined) {
      user.name = name.trim();
    }

    // 3. (Optional) Update password if they provide a new one
    if (password !== undefined) {
      user.password = password;
    }

    // 4. Save the updated user
    const updatedUser = await user.save();

    // 5. Send back the new user info (and a new token, just in case)
    const token = jwt.sign({ id: updatedUser._id }, process.env.JWT_SECRET, {
      expiresIn: '30d',
    });

    return res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      token,
    });
  } catch (error) {
    console.error('Update profile error:', error.message);
    return res.status(500).json({ message: 'Server error' });
  }
});


module.exports = router;