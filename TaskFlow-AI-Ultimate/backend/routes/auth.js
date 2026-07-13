const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../db');
const authMiddleware = require('../middleware/auth');

const JWT_SECRET = process.env.JWT_SECRET || 'taskflow_ai_ultimate_secret_key';

// @route   POST /api/auth/register
// @desc    Register user
router.post('/register', async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ message: 'Please enter all fields.' });
  }

  try {
    // Check if user already exists
    const userByEmail = await User.findOne({ email });
    if (userByEmail) {
      return res.status(400).json({ message: 'User with this email already exists.' });
    }

    const userByUsername = await User.findOne({ username });
    if (userByUsername) {
      return res.status(400).json({ message: 'Username is already taken.' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const newUser = await User.create({
      username,
      email,
      password: hashedPassword,
      xp: 0,
      level: 1,
      badges: [],
      streak: 0,
      theme: 'cyber',
      languages: 'en'
    });

    // Create JWT Token
    const token = jwt.sign({ id: newUser._id || newUser.id, username: newUser.username }, JWT_SECRET, {
      expiresIn: '7d'
    });

    res.status(201).json({
      token,
      user: {
        id: newUser._id || newUser.id,
        username: newUser.username,
        email: newUser.email,
        xp: newUser.xp,
        level: newUser.level,
        badges: newUser.badges,
        streak: newUser.streak,
        theme: newUser.theme,
        languages: newUser.languages
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error during registration.' });
  }
});

// @route   POST /api/auth/login
// @desc    Login user
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Please enter all fields.' });
  }

  try {
    // Find user by email or username
    let user = await User.findOne({ email });
    if (!user) {
      user = await User.findOne({ username: email }); // fallback check username
    }

    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials.' });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials.' });
    }

    // Calculate streak adjustments
    const todayStr = new Date().toISOString().split('T')[0];
    let newStreak = user.streak || 0;
    if (user.lastActiveDate) {
      const lastActive = new Date(user.lastActiveDate);
      const today = new Date(todayStr);
      const diffTime = Math.abs(today - lastActive);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        newStreak += 1;
      } else if (diffDays > 1) {
        newStreak = 1; // reset streak
      }
    } else {
      newStreak = 1; // start streak
    }

    // Update last active date and streak
    const updatedUser = await User.findByIdAndUpdate(
      user._id || user.id,
      { lastActiveDate: todayStr, streak: newStreak },
      { new: true }
    );

    // Create JWT Token
    const token = jwt.sign({ id: updatedUser._id || updatedUser.id, username: updatedUser.username }, JWT_SECRET, {
      expiresIn: '7d'
    });

    res.json({
      token,
      user: {
        id: updatedUser._id || updatedUser.id,
        username: updatedUser.username,
        email: updatedUser.email,
        xp: updatedUser.xp,
        level: updatedUser.level,
        badges: updatedUser.badges,
        streak: updatedUser.streak,
        theme: updatedUser.theme,
        languages: updatedUser.languages
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error during login.' });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user profile
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    res.json({
      id: user._id || user.id,
      username: user.username,
      email: user.email,
      xp: user.xp,
      level: user.level,
      badges: user.badges,
      streak: user.streak,
      theme: user.theme,
      languages: user.languages
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error fetching profile.' });
  }
});

// @route   PUT /api/auth/profile
// @desc    Update user profile / settings
router.put('/profile', authMiddleware, async (req, res) => {
  const { theme, languages, xp, level, badges, streak } = req.body;
  const updates = {};
  
  if (theme !== undefined) updates.theme = theme;
  if (languages !== undefined) updates.languages = languages;
  if (xp !== undefined) updates.xp = xp;
  if (level !== undefined) updates.level = level;
  if (badges !== undefined) updates.badges = badges;
  if (streak !== undefined) updates.streak = streak;

  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      { new: true }
    );
    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found.' });
    }
    res.json({
      id: updatedUser._id || updatedUser.id,
      username: updatedUser.username,
      email: updatedUser.email,
      xp: updatedUser.xp,
      level: updatedUser.level,
      badges: updatedUser.badges,
      streak: updatedUser.streak,
      theme: updatedUser.theme,
      languages: updatedUser.languages
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error updating profile.' });
  }
});

// @route   GET /api/auth/leaderboard
// @desc    Get leaderboard rankings sorted by XP
router.get('/leaderboard', authMiddleware, async (req, res) => {
  try {
    const users = await User.find({}).sort({ xp: -1 }).limit(20);
    const leaderboard = users.map(u => ({
      id: u._id || u.id,
      username: u.username,
      xp: u.xp || 0,
      level: u.level || 1,
      badges: u.badges || [],
      streak: u.streak || 0
    }));
    res.json(leaderboard);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching leaderboard.' });
  }
});

module.exports = router;
