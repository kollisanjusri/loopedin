// server/index.js (This is your main server file)
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');
const { createCorsOptions } = require('./config/corsOptions');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();
const corsOptions = createCorsOptions();

// Security & Parsing Middleware
app.use(helmet());
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json()); // for parsing application/json

// --- API Routes ---
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/tasks', require('./routes/taskRoutes'));
app.use('/api/notes', require('./routes/noteRoutes'));
app.use('/api/chat', require('./routes/chatRoutes'));
app.use('/api/news', require('./routes/newsRoutes'));

// --- THIS IS THE NEW ROUTE ---
app.use('/api/learn', require('./routes/learnRoutes'));

app.use((err, req, res, next) => {
  if (err.status === 403 || err.message === 'Not allowed by CORS') {
    return res.status(403).json({ message: 'Not allowed by CORS' });
  }
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ message: 'Invalid JSON payload' });
  }
  console.error('Unhandled server error:', err.message);
  return res.status(500).json({ message: 'Server error' });
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));