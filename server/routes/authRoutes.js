const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

/**
 * Generate a JWT token helper
 */
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, username: user.username, role: user.role },
    process.env.JWT_SECRET || 'quizmaster_default_college_secret_key',
    { expiresIn: '7d' }
  );
};

// ==========================================
// @route   POST /api/auth/register
// @desc    Register a new Teacher or Student
// @access  Public
// ==========================================
router.post('/register', async (req, res) => {
  try {
    const { username, password, confirmPassword, role } = req.body;

    // 1. Validate required fields
    if (!username || !password || !confirmPassword || !role) {
      return res.status(400).json({
        success: false,
        message: 'Please fill in all fields (username, password, confirm password, role).',
      });
    }

    // 2. Validate role
    if (!['teacher', 'student'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Must select either "teacher" or "student".',
      });
    }

    // 3. Validate password match
    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match. Please verify your passwords.',
      });
    }

    // 4. Validate password length
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    // 5. Check if username already exists
    const existingUser = await User.findOne({ username: username.trim() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'This username is already taken. Please choose another username.',
      });
    }

    // 6. Hash password with bcryptjs
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 7. Save user in MongoDB Atlas
    const newUser = await User.create({
      username: username.trim(),
      password: hashedPassword,
      role,
    });

    // 8. Generate JWT token
    const token = generateToken(newUser);

    return res.status(201).json({
      success: true,
      message: 'Registration successful!',
      token,
      user: {
        _id: newUser._id,
        username: newUser.username,
        role: newUser.role,
      },
    });
  } catch (error) {
    console.error('Registration Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during registration. Please try again.',
      error: error.message,
    });
  }
});

// ==========================================
// @route   POST /api/auth/login
// @desc    Log in an existing Teacher or Student
// @access  Public
// ==========================================
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // 1. Validate inputs
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both username and password.',
      });
    }

    // 2. Find user by username
    const user = await User.findOne({ username: username.trim() });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid username or password.',
      });
    }

    // 3. Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Invalid username or password.',
      });
    }

    // 4. Generate JWT token
    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        _id: user._id,
        username: user.username,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during login. Please try again.',
      error: error.message,
    });
  }
});

// ==========================================
// @route   GET /api/auth/me
// @desc    Get current logged in user details
// @access  Private
// ==========================================
router.get('/me', protect, async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      user: {
        _id: req.user._id,
        username: req.user.username,
        role: req.user.role,
        createdAt: req.user.createdAt,
      },
    });
  } catch (error) {
    console.error('Get Me Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error fetching user profile.',
    });
  }
});

module.exports = router;
