const mongoose = require('mongoose');

// Result Schema to track student quiz submissions and scores
const resultSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  quizId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quiz',
    required: true,
  },
  score: {
    type: Number,
    required: true,
  },
  totalMarks: {
    type: Number,
    required: true,
  },
  submittedAt: {
    type: Date,
    default: Date.now,
  },
});

// Prevent duplicate submissions of the same quiz by the same student at the database level as well
resultSchema.index({ studentId: 1, quizId: 1 }, { unique: true });

module.exports = mongoose.model('Result', resultSchema);
