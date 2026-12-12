const mongoose = require('mongoose');

// Question Schema for each question within a quiz
const questionSchema = new mongoose.Schema({
  questionText: {
    type: String,
    required: [true, 'Question text is required'],
    trim: true,
  },
  options: {
    type: [String],
    required: [true, 'Four options are required'],
    validate: {
      validator: function (val) {
        return Array.isArray(val) && val.length === 4;
      },
      message: 'Each question must have exactly 4 options',
    },
  },
  // Index (0, 1, 2, or 3) pointing to the correct option in options array
  correctAnswer: {
    type: Number,
    required: [true, 'Correct answer index is required'],
    min: 0,
    max: 3,
  },
});

// Quiz Schema
const quizSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Quiz title is required'],
    trim: true,
  },
  quizCode: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
  },
  teacherId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  // Timer configuration decided by the teacher:
  // 'none' = untimed, 'quiz' = total minutes for whole quiz, 'question' = seconds per question
  timerMode: {
    type: String,
    enum: ['none', 'quiz', 'question'],
    default: 'none',
  },
  quizTimeLimit: {
    type: Number, // in minutes (used when timerMode === 'quiz')
    default: 10,
    min: 1,
    max: 180,
  },
  questionTimeLimit: {
    type: Number, // in seconds (used when timerMode === 'question')
    default: 30,
    min: 5,
    max: 300,
  },
  questions: {
    type: [questionSchema],
    required: true,
    validate: {
      validator: function (val) {
        return Array.isArray(val) && val.length > 0;
      },
      message: 'Quiz must contain at least 1 question',
    },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Quiz', quizSchema);
