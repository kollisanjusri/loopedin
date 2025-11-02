// server/routes/chatRoutes.js

const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware'); 
const { GoogleGenerativeAI } = require('@google/generative-ai');
const Task = require('../models/Task');
const Note = require('../models/Note');

// Initialize the AI
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

// --- THIS IS THE NEW MODEL NAME ---
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-pro' });

// @route   POST /api/chat
// @access  Private
router.post('/', protect, async (req, res) => {
  const { message } = req.body; 
  const userId = req.user._id; 

  if (!message) {
    return res.status(400).json({ message: 'Please provide a message' });
  }

  try {
    // Fetch the user's data (tasks and notes)
    const tasks = await Task.find({ user: userId });
    const notes = await Note.find({ user: userId });

    // Format the data into a "context" string
    let context = "--- USER'S DATA ---\n";
    
    context += "\n--- TASKS ---\n";
    if (tasks.length > 0) {
      tasks.forEach(task => {
        context += `- ${task.title} (Status: ${task.status}, Due: ${task.dueDate || 'N/A'})\n`;
      });
    } else {
      context += "No tasks found.\n";
    }

    context += "\n--- NOTES ---\n";
    if (notes.length > 0) {
      notes.forEach(note => {
        context += `Title: ${note.title}\nContent: ${note.content}\n---\n`;
      });
    } else {
      context += "No notes found.\n";
    }
    
    context += "--- END OF DATA ---\n";

    // Create the final prompt
    const prompt = `
      You are "LoopedIn AI," a helpful assistant.
      Based *only* on the data provided below, answer the user's question.
      If the question is general (like "Hello," "Who are you?," or a general knowledge question like "What is a heart?"), answer it as a helpful assistant.
      Do not mention the data context unless the user asks about it.

      ${context}

      User's Question: "${message}"
    `;

    // Send to Google AI and get a response
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Send the AI's reply back to the frontend
    res.json({ reply: text });

  } catch (error) {
    console.error('Error with Google AI:', error);
    res.status(500).json({ message: "Error communicating with AI" });
  }
});

module.exports = router;