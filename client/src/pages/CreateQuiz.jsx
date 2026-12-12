import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { quizAPI } from '../services/api';
import QuizTimerSettings from '../components/QuizTimerSettings';
import { formatQuizTimerLabel, validateTimerFields } from '../utils/timerHelpers';

const CreateQuiz = () => {
  const [title, setTitle] = useState('');
  const [timerMode, setTimerMode] = useState('none');
  const [quizTimeLimit, setQuizTimeLimit] = useState(10);
  const [questionTimeLimit, setQuestionTimeLimit] = useState(30);
  const [questions, setQuestions] = useState([
    {
      questionText: '',
      options: ['', '', '', ''],
      correctAnswer: 0, // index 0, 1, 2, or 3
    },
  ]);

  const [error, setError] = useState('');
  const [aiSuccess, setAiSuccess] = useState('');
  const [createdQuiz, setCreatedQuiz] = useState(null);
  const [loading, setLoading] = useState(false);

  // AI Generator state
  const [showAiPanel, setShowAiPanel] = useState(true);
  const [aiSubject, setAiSubject] = useState('');
  const [aiChapter, setAiChapter] = useState('');
  const [aiTopics, setAiTopics] = useState('');
  const [aiNumQuestions, setAiNumQuestions] = useState(5);
  const [aiDifficulty, setAiDifficulty] = useState('Medium');
  const [aiAppend, setAiAppend] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiUsage, setAiUsage] = useState(null);

  const fetchAiLimit = async () => {
    try {
      const res = await quizAPI.getAiLimit();
      if (res.data.success) {
        setAiUsage(res.data.aiUsage);
      }
    } catch (err) {
      console.warn('Could not fetch AI limit:', err.message);
    }
  };

  useEffect(() => {
    fetchAiLimit();
  }, []);

  // Add question block
  const handleAddQuestion = () => {
    setQuestions([
      ...questions,
      {
        questionText: '',
        options: ['', '', '', ''],
        correctAnswer: 0,
      },
    ]);
  };

  // Remove question block
  const handleRemoveQuestion = (indexToRemove) => {
    if (questions.length <= 1) {
      setError('A quiz must have at least one question.');
      return;
    }
    const updated = questions.filter((_, idx) => idx !== indexToRemove);
    setQuestions(updated);
  };

  // Change question text
  const handleQuestionTextChange = (qIndex, text) => {
    const updated = [...questions];
    updated[qIndex].questionText = text;
    setQuestions(updated);
    setError('');
  };

  // Change option text
  const handleOptionChange = (qIndex, optIndex, text) => {
    const updated = [...questions];
    updated[qIndex].options[optIndex] = text;
    setQuestions(updated);
    setError('');
  };

  // Change correct answer selection
  const handleCorrectAnswerChange = (qIndex, ansIndex) => {
    const updated = [...questions];
    updated[qIndex].correctAnswer = Number(ansIndex);
    setQuestions(updated);
  };

  // Generate quiz questions using AI
  const handleGenerateAI = async (e) => {
    e.preventDefault();
    setError('');
    setAiSuccess('');

    if (!aiSubject.trim()) {
      setError('Please enter a Subject Name for AI generation.');
      return;
    }
    if (!aiChapter.trim()) {
      setError('Please enter a Chapter Name for AI generation.');
      return;
    }

    const count = Number(aiNumQuestions);
    if (!Number.isFinite(count) || count < 1 || count > 20) {
      setError('Number of AI questions must be between 1 and 20.');
      return;
    }

    try {
      setAiLoading(true);
      const res = await quizAPI.generateWithAI({
        subject: aiSubject,
        chapter: aiChapter,
        topics: aiTopics,
        numQuestions: count,
        difficulty: aiDifficulty,
      });

      if (res.data.success) {
        const hasFilledQuestions = questions.some(
          (q) => q.questionText.trim() || q.options.some((opt) => opt.trim())
        );

        if (aiAppend && hasFilledQuestions) {
          setQuestions((prev) => [...prev, ...res.data.questions]);
          if (!title.trim()) {
            setTitle(res.data.title);
          }
        } else {
          setTitle(res.data.title);
          setQuestions(res.data.questions);
        }

        if (res.data.aiUsage) {
          setAiUsage(res.data.aiUsage);
        }

        setAiSuccess(
          res.data.message ||
            `Generated ${res.data.questions.length} questions! Review below and click Create Quiz.`
        );
      }
    } catch (err) {
      setError(err.message || 'Failed to generate quiz with AI.');
      fetchAiLimit();
    } finally {
      setAiLoading(false);
    }
  };

  // Form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validations
    if (!title.trim()) {
      setError('Please provide a quiz title.');
      return;
    }

    const timerError = validateTimerFields(timerMode, quizTimeLimit, questionTimeLimit);
    if (timerError) {
      setError(timerError);
      return;
    }

    if (questions.length === 0) {
      setError('Please add at least one question.');
      return;
    }

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.questionText.trim()) {
        setError(`Question #${i + 1} is missing its question text.`);
        return;
      }

      for (let j = 0; j < 4; j++) {
        if (!q.options[j].trim()) {
          setError(`Question #${i + 1}, Option ${j + 1} cannot be empty.`);
          return;
        }
      }
    }

    try {
      setLoading(true);
      const res = await quizAPI.create({
        title,
        timerMode,
        quizTimeLimit: Number(quizTimeLimit),
        questionTimeLimit: Number(questionTimeLimit),
        questions,
      });

      if (res.data.success) {
        setCreatedQuiz(res.data.quiz);
      }
    } catch (err) {
      setError(err.message || 'Failed to create quiz. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="dashboard-header">
        <div>
          <h2>Create a New Quiz</h2>
          <p className="text-muted">Enter a title and create multiple-choice questions with 4 options each.</p>
        </div>
        <Link to="/teacher/dashboard" className="btn btn-secondary">
          &larr; Back to Dashboard
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {aiSuccess && <div className="alert alert-success">{aiSuccess}</div>}

      {/* Success Modal / Banner showing Generated Quiz Code */}
      {createdQuiz ? (
        <div className="card success-card">
          <div className="success-icon">&#10004;</div>
          <h3>Quiz Created Successfully!</h3>
          <p>Share this unique quiz code with your students so they can join:</p>

          <div className="quiz-code-display">
            <span className="code-label">Quiz Code:</span>
            <span className="code-value">{createdQuiz.quizCode}</span>
          </div>

          <p className="text-muted">
            Title: <strong>{createdQuiz.title}</strong> &bull; Total Questions: <strong>{createdQuiz.questions.length}</strong> &bull; Time Limit: <strong>{formatQuizTimerLabel(createdQuiz)}</strong>
          </p>

          <div className="action-row" style={{ marginTop: '1.5rem' }}>
            <Link to="/teacher/dashboard" className="btn btn-primary">
              View in My Quizzes
            </Link>
            <button
              onClick={() => {
                setCreatedQuiz(null);
                setAiSuccess('');
                setTitle('');
                setTimerMode('none');
                setQuizTimeLimit(10);
                setQuestionTimeLimit(30);
                setQuestions([
                  { questionText: '', options: ['', '', '', ''], correctAnswer: 0 },
                ]);
              }}
              className="btn btn-secondary"
            >
              + Create Another Quiz
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* AI Quiz Generator Card */}
          <div className="card ai-generator-card">
            <div className="card-header-flex" style={{ marginBottom: showAiPanel ? '1rem' : 0 }}>
              <div>
                <h3>Generate Quiz Automatically with AI</h3>
                <p className="text-muted" style={{ fontSize: '0.9rem', marginTop: '0.2rem' }}>
                  Enter a Subject, Chapter, and optional single or multiple Topics to auto-create questions.
                </p>
                {aiUsage && (
                  <span
                    className={`ai-limit-badge ${
                      aiUsage.remaining === 0 ? 'ai-limit-exhausted' : ''
                    }`}
                  >
                    Daily AI Limit: {aiUsage.remaining} of {aiUsage.limit} remaining today
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setShowAiPanel((prev) => !prev)}
                className="btn btn-sm btn-outline"
              >
                {showAiPanel ? 'Hide AI Generator' : 'Show AI Generator'}
              </button>
            </div>

            {showAiPanel && (
              <form onSubmit={handleGenerateAI} className="ai-generator-form">
                <div className="options-grid">
                  <div className="form-group">
                    <label htmlFor="aiSubject">Subject Name *</label>
                    <input
                      type="text"
                      id="aiSubject"
                      value={aiSubject}
                      onChange={(e) => { setAiSubject(e.target.value); setError(''); }}
                      placeholder="e.g., Database Management Systems"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="aiChapter">Chapter Name *</label>
                    <input
                      type="text"
                      id="aiChapter"
                      value={aiChapter}
                      onChange={(e) => { setAiChapter(e.target.value); setError(''); }}
                      placeholder="e.g., Normalization"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="aiTopics">
                    Topic(s) in Detail (Optional — single topic or comma-separated multiple topics)
                  </label>
                  <input
                    type="text"
                    id="aiTopics"
                    value={aiTopics}
                    onChange={(e) => { setAiTopics(e.target.value); setError(''); }}
                    placeholder="e.g., 1NF, 2NF, 3NF, BCNF (leave blank to cover the whole chapter)"
                  />
                </div>

                <div className="options-grid">
                  <div className="form-group">
                    <label htmlFor="aiNumQuestions">Number of Questions (1–20)</label>
                    <input
                      type="number"
                      id="aiNumQuestions"
                      min="1"
                      max="20"
                      value={aiNumQuestions}
                      onChange={(e) => setAiNumQuestions(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="aiDifficulty">Difficulty Level</label>
                    <select
                      id="aiDifficulty"
                      value={aiDifficulty}
                      onChange={(e) => setAiDifficulty(e.target.value)}
                      className="select-input"
                    >
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </select>
                  </div>
                </div>

                <div className="ai-generator-footer">
                  <label className="checkbox-inline">
                    <input
                      type="checkbox"
                      checked={aiAppend}
                      onChange={(e) => setAiAppend(e.target.checked)}
                    />
                    <span>Append to existing questions instead of replacing</span>
                  </label>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={aiLoading || (aiUsage && aiUsage.remaining <= 0)}
                  >
                    {aiUsage && aiUsage.remaining <= 0
                      ? 'Daily AI Limit Reached'
                      : aiLoading
                      ? 'Generating Questions with AI...'
                      : 'Generate Questions with AI'}
                  </button>
                </div>
              </form>
            )}
          </div>

          <form onSubmit={handleSubmit} className="quiz-form">
          {/* Quiz Title & Timing Settings */}
          <div className="card">
            <div className="form-group">
              <label htmlFor="quizTitle">Quiz Title *</label>
              <input
                type="text"
                id="quizTitle"
                value={title}
                onChange={(e) => { setTitle(e.target.value); setError(''); }}
                placeholder="e.g., Computer Networks Midterm Quiz"
                required
              />
            </div>

            <QuizTimerSettings
              timerMode={timerMode}
              setTimerMode={(val) => { setTimerMode(val); setError(''); }}
              quizTimeLimit={quizTimeLimit}
              setQuizTimeLimit={(val) => { setQuizTimeLimit(val); setError(''); }}
              questionTimeLimit={questionTimeLimit}
              setQuestionTimeLimit={(val) => { setQuestionTimeLimit(val); setError(''); }}
            />
          </div>

          {/* Questions List */}
          {questions.map((question, qIdx) => (
            <div key={qIdx} className="card question-card">
              <div className="question-header">
                <h4>Question #{qIdx + 1}</h4>
                {questions.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveQuestion(qIdx)}
                    className="btn btn-sm btn-danger"
                  >
                    Remove Question
                  </button>
                )}
              </div>

              <div className="form-group">
                <label>Question Text *</label>
                <input
                  type="text"
                  value={question.questionText}
                  onChange={(e) => handleQuestionTextChange(qIdx, e.target.value)}
                  placeholder={`Enter question #${qIdx + 1}`}
                  required
                />
              </div>

              <div className="options-grid">
                {question.options.map((opt, optIdx) => (
                  <div key={optIdx} className="form-group">
                    <label>Option {optIdx + 1} *</label>
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => handleOptionChange(qIdx, optIdx, e.target.value)}
                      placeholder={`Enter text for Option ${optIdx + 1}`}
                      required
                    />
                  </div>
                ))}
              </div>

              <div className="form-group" style={{ marginTop: '0.75rem' }}>
                <label>Select Correct Answer *</label>
                <select
                  value={question.correctAnswer}
                  onChange={(e) => handleCorrectAnswerChange(qIdx, e.target.value)}
                  className="select-input"
                >
                  <option value={0}>Option 1 is Correct</option>
                  <option value={1}>Option 2 is Correct</option>
                  <option value={2}>Option 3 is Correct</option>
                  <option value={3}>Option 4 is Correct</option>
                </select>
              </div>
            </div>
          ))}

          {/* Form Actions */}
          <div className="quiz-form-footer">
            <button
              type="button"
              onClick={handleAddQuestion}
              className="btn btn-secondary"
            >
              + Add Question
            </button>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={loading}
            >
              {loading ? 'Creating Quiz...' : 'Create Quiz'}
            </button>
          </div>
        </form>
        </>
      )}
    </div>
  );
};

export default CreateQuiz;
