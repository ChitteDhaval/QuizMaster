const express = require('express');
const router = express.Router();
const Result = require('../models/Result');
const Quiz = require('../models/Quiz');
const { protect, authorize } = require('../middleware/authMiddleware');

// ==========================================
// @route   GET /api/results/teacher
// @desc    Teacher views all student submissions for their quizzes
// @access  Private (Teacher only)
// ==========================================
router.get('/teacher', protect, authorize('teacher'), async (req, res) => {
  try {
    // 1. Find all quizzes owned by this teacher
    const teacherQuizzes = await Quiz.find({ teacherId: req.user._id }).select('_id');
    const quizIds = teacherQuizzes.map((q) => q._id);

    // 2. Find all results matching those quiz IDs
    const results = await Result.find({ quizId: { $in: quizIds } })
      .populate('studentId', 'username')
      .populate('quizId', 'title quizCode')
      .sort({ submittedAt: -1 });

    return res.status(200).json({
      success: true,
      count: results.length,
      results,
    });
  } catch (error) {
    console.error('Fetch Teacher Results Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error retrieving quiz results.',
    });
  }
});

// ==========================================
// @route   GET /api/results/student
// @desc    Student views their own quiz history
// @access  Private (Student only)
// ==========================================
router.get('/student', protect, authorize('student'), async (req, res) => {
  try {
    const results = await Result.find({ studentId: req.user._id })
      .populate('quizId', 'title quizCode')
      .sort({ submittedAt: -1 });

    return res.status(200).json({
      success: true,
      count: results.length,
      results,
    });
  } catch (error) {
    console.error('Fetch Student Results Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error retrieving your results.',
    });
  }
});

// ==========================================
// @route   GET /api/results/:id
// @desc    Get detailed result by ID
// @access  Private
// ==========================================
router.get('/:id', protect, async (req, res) => {
  try {
    const result = await Result.findById(req.params.id)
      .populate('studentId', 'username')
      .populate('quizId', 'title quizCode teacherId');

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Result not found.',
      });
    }

    // Check permissions: Either the student who took it, or the teacher who created the quiz
    const isStudentOwner = result.studentId._id.toString() === req.user._id.toString();
    const isTeacherOwner =
      result.quizId &&
      result.quizId.teacherId &&
      result.quizId.teacherId.toString() === req.user._id.toString();

    if (!isStudentOwner && !isTeacherOwner) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You are not authorized to view this result.',
      });
    }

    return res.status(200).json({
      success: true,
      result,
    });
  } catch (error) {
    console.error('Fetch Single Result Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error retrieving result.',
    });
  }
});

module.exports = router;
