const mongoose = require('mongoose');

// User Schema for Teachers and Students
const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    minlength: [3, 'Username must be at least 3 characters long'],
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters long'],
  },
  role: {
    type: String,
    enum: ['teacher', 'student'],
    required: [true, 'Role selection (teacher or student) is required'],
  },
  // Tracks daily AI quiz generation quota per teacher
  aiGenerationUsage: {
    date: {
      type: String,
      default: '',
    },
    count: {
      type: Number,
      default: 0,
    },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('User', userSchema);
