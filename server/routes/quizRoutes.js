const express = require('express');
const router = express.Router();
const Quiz = require('../models/Quiz');
const Result = require('../models/Result');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/authMiddleware');
const { generateQuizWithAI } = require('../utils/aiQuizGenerator');

/**
 * Return today's local date string in YYYY-MM-DD format for daily quota resets.
 */
const getTodayDateKey = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Compute teacher's daily AI generation usage and remaining quota.
 */
const getTeacherAiUsage = (user) => {
  const rawLimit = parseInt(process.env.AI_DAILY_LIMIT, 10);
  const limit = Number.isFinite(rawLimit) && rawLimit >= 1 ? rawLimit : 2;
  const today = getTodayDateKey();
  const used =
    user?.aiGenerationUsage?.date === today
      ? Number(user.aiGenerationUsage.count) || 0
      : 0;

  return {
    date: today,
    used,
    limit,
    remaining: Math.max(0, limit - used),
  };
};

/**
 * Helper to generate a random 6-character uppercase alphanumeric quiz code
 * e.g., 'QZ4892'
 */
const generateQuizCode = async () => {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let isUnique = false;
  let code = '';

  while (!isUnique) {
    code = '';
    for (let i = 0; i < 6; i++) {
      code += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    // Check if code is already used
    const existing = await Quiz.findOne({ quizCode: code });
    if (!existing) {
      isUnique = true;
    }
  }

  return code;
};

/**
 * Validate quiz title, timer settings, and questions array.
 * Returns { errorMessage, sanitizedPayload } so POST and PUT share the exact same checks.
 */
const validateQuizPayload = ({
  title,
  questions,
  timerMode = 'none',
  quizTimeLimit = 10,
  questionTimeLimit = 30,
}) => {
  if (!title || !title.trim()) {
    return { errorMessage: 'Please provide a quiz title.' };
  }

  // Validate timer mode and durations
  if (!['none', 'quiz', 'question'].includes(timerMode)) {
    return { errorMessage: 'Invalid timer mode selected.' };
  }

  const parsedQuizTime = Number(quizTimeLimit);
  if (
    timerMode === 'quiz' &&
    (!Number.isFinite(parsedQuizTime) || parsedQuizTime < 1 || parsedQuizTime > 180)
  ) {
    return {
      errorMessage: 'Total quiz time limit must be between 1 and 180 minutes.',
    };
  }

  const parsedQuestionTime = Number(questionTimeLimit);
  if (
    timerMode === 'question' &&
    (!Number.isFinite(parsedQuestionTime) || parsedQuestionTime < 5 || parsedQuestionTime > 300)
  ) {
    return {
      errorMessage: 'Time per question must be between 5 and 300 seconds.',
    };
  }

  if (!questions || !Array.isArray(questions) || questions.length === 0) {
    return { errorMessage: 'A quiz must contain at least one question.' };
  }

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    if (!q.questionText || !q.questionText.trim()) {
      return { errorMessage: `Question #${i + 1} is missing question text.` };
    }

    if (!q.options || !Array.isArray(q.options) || q.options.length !== 4) {
      return { errorMessage: `Question #${i + 1} must have exactly 4 options.` };
    }

    for (let j = 0; j < 4; j++) {
      if (!q.options[j] || !q.options[j].trim()) {
        return {
          errorMessage: `Question #${i + 1}, Option ${j + 1} cannot be empty.`,
        };
      }
    }

    if (
      typeof q.correctAnswer !== 'number' ||
      q.correctAnswer < 0 ||
      q.correctAnswer > 3
    ) {
      return {
        errorMessage: `Question #${i + 1} must have a valid correct answer (Option 1, 2, 3, or 4).`,
      };
    }
  }

  return {
    sanitizedPayload: {
      title: title.trim(),
      timerMode,
      quizTimeLimit: timerMode === 'quiz' ? Math.round(parsedQuizTime) : 10,
      questionTimeLimit:
        timerMode === 'question' ? Math.round(parsedQuestionTime) : 30,
      questions,
    },
  };
};

// ==========================================
// @route   GET /api/quizzes/ai-limit
// @desc    Get teacher's remaining daily AI quiz generation quota
// @access  Private (Teacher only)
// ==========================================
router.get('/ai-limit', protect, authorize('teacher'), (req, res) => {
  const aiUsage = getTeacherAiUsage(req.user);
  return res.status(200).json({
    success: true,
    aiUsage,
  });
});

// ==========================================
// @route   POST /api/quizzes/generate-ai
// @desc    Teacher generates quiz title & questions using AI (daily limited)
// @access  Private (Teacher only)
// ==========================================
router.post('/generate-ai', protect, authorize('teacher'), async (req, res) => {
  try {
    const usage = getTeacherAiUsage(req.user);

    // Enforce daily AI generation limit per teacher
    if (usage.remaining <= 0) {
      return res.status(429).json({
        success: false,
        message: `Daily AI limit reached (${usage.limit} per day). Please try again tomorrow or add questions manually.`,
        aiUsage: usage,
      });
    }

    const { subject, chapter, topics, numQuestions, difficulty } = req.body;

    if (!subject || !subject.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a Subject Name.',
      });
    }

    if (!chapter || !chapter.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a Chapter Name.',
      });
    }

    const parsedCount = Number(numQuestions) || 5;
    if (parsedCount < 1 || parsedCount > 20) {
      return res.status(400).json({
        success: false,
        message: 'Number of questions must be between 1 and 20.',
      });
    }

    const allowedDifficulties = ['Easy', 'Medium', 'Hard'];
    const cleanDifficulty = allowedDifficulties.includes(difficulty) ? difficulty : 'Medium';

    const generated = await generateQuizWithAI({
      subject,
      chapter,
      topics,
      numQuestions: parsedCount,
      difficulty: cleanDifficulty,
    });

    // Increment daily usage count only after successful AI generation
    const updatedCount = usage.used + 1;
    await User.findByIdAndUpdate(req.user._id, {
      aiGenerationUsage: {
        date: usage.date,
        count: updatedCount,
      },
    });

    const updatedUsage = {
      date: usage.date,
      used: updatedCount,
      limit: usage.limit,
      remaining: Math.max(0, usage.limit - updatedCount),
    };

    return res.status(200).json({
      success: true,
      message: `Generated ${generated.questions.length} questions using AI! (${updatedUsage.remaining} of ${updatedUsage.limit} AI generations remaining today)`,
      title: generated.title,
      questions: generated.questions,
      aiUsage: updatedUsage,
    });
  } catch (error) {
    console.error('AI Quiz Generation Error:', error.message);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Failed to generate quiz using AI.',
    });
  }
});

// ==========================================
// @route   POST /api/quizzes
// @desc    Teacher creates a new quiz
// @access  Private (Teacher only)
// ==========================================
router.post('/', protect, authorize('teacher'), async (req, res) => {
  try {
    const { errorMessage, sanitizedPayload } = validateQuizPayload(req.body);
    if (errorMessage) {
      return res.status(400).json({
        success: false,
        message: errorMessage,
      });
    }

    // Generate unique quiz code
    const quizCode = await generateQuizCode();

    // Save quiz to MongoDB Atlas
    const newQuiz = await Quiz.create({
      ...sanitizedPayload,
      quizCode,
      teacherId: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: 'Quiz created successfully!',
      quiz: newQuiz,
    });
  } catch (error) {
    console.error('Create Quiz Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while creating quiz.',
      error: error.message,
    });
  }
});

// ==========================================
// @route   GET /api/quizzes/my-quizzes
// @desc    Teacher fetches all their created quizzes
// @access  Private (Teacher only)
// ==========================================
router.get('/my-quizzes', protect, authorize('teacher'), async (req, res) => {
  try {
    const quizzes = await Quiz.find({ teacherId: req.user._id }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: quizzes.length,
      quizzes,
    });
  } catch (error) {
    console.error('Fetch My Quizzes Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error fetching teacher quizzes.',
    });
  }
});

// ==========================================
// @route   GET /api/quizzes/:id
// @desc    Get a single quiz by ID (for Teacher editing)
// @access  Private (Teacher owner only)
// ==========================================
router.get('/:id', protect, authorize('teacher'), async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found.',
      });
    }

    // Verify ownership
    if (quiz.teacherId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You can only view and edit your own quizzes.',
      });
    }

    return res.status(200).json({
      success: true,
      quiz,
    });
  } catch (error) {
    console.error('Get Quiz By ID Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error fetching quiz.',
    });
  }
});

// ==========================================
// @route   PUT /api/quizzes/:id
// @desc    Teacher edits their existing quiz
// @access  Private (Teacher owner only)
// ==========================================
router.put('/:id', protect, authorize('teacher'), async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found.',
      });
    }

    // Verify ownership
    if (quiz.teacherId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You can only edit your own quizzes.',
      });
    }

    const { errorMessage, sanitizedPayload } = validateQuizPayload(req.body);
    if (errorMessage) {
      return res.status(400).json({
        success: false,
        message: errorMessage,
      });
    }

    quiz.title = sanitizedPayload.title;
    quiz.timerMode = sanitizedPayload.timerMode;
    quiz.quizTimeLimit = sanitizedPayload.quizTimeLimit;
    quiz.questionTimeLimit = sanitizedPayload.questionTimeLimit;
    quiz.questions = sanitizedPayload.questions;
    await quiz.save();

    return res.status(200).json({
      success: true,
      message: 'Quiz updated successfully!',
      quiz,
    });
  } catch (error) {
    console.error('Update Quiz Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error updating quiz.',
    });
  }
});

// ==========================================
// @route   DELETE /api/quizzes/:id
// @desc    Teacher deletes their quiz
// @access  Private (Teacher owner only)
// ==========================================
router.delete('/:id', protect, authorize('teacher'), async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found.',
      });
    }

    // Verify ownership
    if (quiz.teacherId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You can only delete your own quizzes.',
      });
    }

    // Delete associated student results
    await Result.deleteMany({ quizId: quiz._id });

    // Delete quiz
    await Quiz.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Quiz and associated results deleted successfully.',
    });
  } catch (error) {
    console.error('Delete Quiz Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error deleting quiz.',
    });
  }
});

// ==========================================
// @route   GET /api/quizzes/join/:code
// @desc    Student validates quiz code & fetches questions
// @access  Private (Student only)
// @note    Never exposes correctAnswer to the student frontend!
// ==========================================
router.get('/join/:code', protect, authorize('student'), async (req, res) => {
  try {
    const code = req.params.code.trim().toUpperCase();

    // 1. Find quiz by code
    const quiz = await Quiz.findOne({ quizCode: code });
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Invalid quiz code. No quiz found with this code.',
      });
    }

    // 2. Prevent duplicate submission: check if student already took this quiz
    const existingResult = await Result.findOne({
      studentId: req.user._id,
      quizId: quiz._id,
    });

    if (existingResult) {
      return res.status(400).json({
        success: false,
        alreadySubmitted: true,
        message: `You have already submitted this quiz! Your score was ${existingResult.score} / ${existingResult.totalMarks}. Duplicate attempts are not allowed.`,
        resultId: existingResult._id,
      });
    }

    // 3. Security: Sanitize questions and DO NOT SEND correctAnswer to the client
    const sanitizedQuestions = quiz.questions.map((q) => ({
      _id: q._id,
      questionText: q.questionText,
      options: q.options,
    }));

    return res.status(200).json({
      success: true,
      quiz: {
        _id: quiz._id,
        title: quiz.title,
        quizCode: quiz.quizCode,
        timerMode: quiz.timerMode || 'none',
        quizTimeLimit: quiz.quizTimeLimit || 10,
        questionTimeLimit: quiz.questionTimeLimit || 30,
        totalQuestions: sanitizedQuestions.length,
        questions: sanitizedQuestions,
      },
    });
  } catch (error) {
    console.error('Join Quiz Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error joining quiz.',
    });
  }
});

// ==========================================
// @route   POST /api/quizzes/:id/submit
// @desc    Student submits quiz answers; graded on backend
// @access  Private (Student only)
// ==========================================
router.post('/:id/submit', protect, authorize('student'), async (req, res) => {
  try {
    const { answers } = req.body;
    // answers format: array or object of selected option indices
    // e.g. { "0": 2, "1": 0 } or [{ questionIndex: 0, selectedAnswer: 2 }]

    // 1. Verify quiz exists
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found.',
      });
    }

    // 2. Check for duplicate submission
    const existingResult = await Result.findOne({
      studentId: req.user._id,
      quizId: quiz._id,
    });

    if (existingResult) {
      return res.status(400).json({
        success: false,
        message: 'You have already submitted this quiz. Multiple submissions are not allowed.',
      });
    }

    // 3. Backend Grading
    let score = 0;
    const totalMarks = quiz.questions.length;

    quiz.questions.forEach((question, index) => {
      // Find what the student selected for this question
      let studentChoice = null;

      if (Array.isArray(answers)) {
        const found = answers.find(
          (a) => a.questionIndex === index || a.questionId === question._id.toString()
        );
        if (found !== undefined) studentChoice = found.selectedAnswer;
      } else if (typeof answers === 'object' && answers !== null) {
        studentChoice = answers[index] !== undefined ? answers[index] : answers[question._id.toString()];
      }

      // Check if student's answer matches the question's correctAnswer
      if (
        studentChoice !== null &&
        studentChoice !== undefined &&
        Number(studentChoice) === question.correctAnswer
      ) {
        score += 1;
      }
    });

    // 4. Save result in MongoDB Atlas
    const newResult = await Result.create({
      studentId: req.user._id,
      quizId: quiz._id,
      score,
      totalMarks,
    });

    return res.status(201).json({
      success: true,
      message: 'Quiz submitted and graded successfully!',
      result: {
        _id: newResult._id,
        score,
        totalMarks,
        quizTitle: quiz.title,
        submittedAt: newResult.submittedAt,
      },
    });
  } catch (error) {
    console.error('Submit Quiz Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while submitting quiz.',
      error: error.message,
    });
  }
});

module.exports = router;
