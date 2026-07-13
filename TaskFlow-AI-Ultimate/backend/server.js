require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { connectDB } = require('./db');

const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');
const workspaceRoutes = require('./routes/workspaces');
const aiRoutes = require('./routes/ai');
const smartRoutes = require('./routes/smart');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
app.use(cors());

// Parse JSON request bodies
app.use(express.json());

// Serve uploads folder statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Register API Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/workspaces', workspaceRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/smart', smartRoutes);

// Base route for testing
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to TaskFlow AI Ultimate API',
    status: 'Online',
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled Error:', err.message);
  res.status(500).json({
    message: 'An unexpected error occurred on the server.',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// Start Server and Database
async function startServer() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`📡 TaskFlow AI Server running on port ${PORT}`);
  });
}

startServer();
