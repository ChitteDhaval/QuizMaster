import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { quizAPI } from '../services/api';
import QuizTimerSettings from '../components/QuizTimerSettings';
import { validateTimerFields } from '../utils/timerHelpers';

const EditQuiz = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [quizCode, setQuizCode] = useState('');
  const [timerMode, setTimerMode] = useState('none');
  const [quizTimeLimit, setQuizTimeLimit] = useState(10);
  const [questionTimeLimit, setQuestionTimeLimit] = useState(30);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Fetch existing quiz details
  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        setLoading(true);
        const res = await quizAPI.getById(id);
        if (res.data.success) {
          setTitle(res.data.quiz.title);
          setQuizCode(res.data.quiz.quizCode);
          setTimerMode(res.data.quiz.timerMode || 'none');
          setQuizTimeLimit(res.data.quiz.quizTimeLimit || 10);
          setQuestionTimeLimit(res.data.quiz.questionTimeLimit || 30);
          setQuestions(res.data.quiz.questions);
        }
      } catch (err) {
        setError(err.message || 'Failed to fetch quiz for editing.');
      } finally {
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [id]);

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

  const handleRemoveQuestion = (idxToRemove) => {
    if (questions.length <= 1) {
      setError('Quiz must have at least one question.');
      return;
    }
    setQuestions(questions.filter((_, idx) => idx !== idxToRemove));
  };

  const handleQuestionTextChange = (qIdx, text) => {
    const updated = [...questions];
    updated[qIdx].questionText = text;
    setQuestions(updated);
  };

  const handleOptionChange = (qIdx, optIdx, text) => {
    const updated = [...questions];
    updated[qIdx].options[optIdx] = text;
    setQuestions(updated);
  };

  const handleCorrectAnswerChange = (qIdx, ansIdx) => {
    const updated = [...questions];
    updated[qIdx].correctAnswer = Number(ansIdx);
    setQuestions(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!title.trim()) {
      setError('Please provide a quiz title.');
      return;
    }

    const timerError = validateTimerFields(timerMode, quizTimeLimit, questionTimeLimit);
    if (timerError) {
      setError(timerError);
      return;
    }

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.questionText.trim()) {
        setError(`Question #${i + 1} text is required.`);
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
      setSaving(true);
      const res = await quizAPI.update(id, {
        title,
        timerMode,
        quizTimeLimit: Number(quizTimeLimit),
        questionTimeLimit: Number(questionTimeLimit),
        questions,
      });
      if (res.data.success) {
        setSuccess('Quiz updated successfully! Redirecting...');
        setTimeout(() => {
          navigate('/teacher/dashboard');
        }, 1200);
      }
    } catch (err) {
      setError(err.message || 'Failed to update quiz.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <p className="loading-text">Loading quiz details...</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="dashboard-header">
        <div>
          <h2>Edit Quiz: {title}</h2>
          <p className="text-muted">
            Quiz Code: <strong>{quizCode}</strong>
          </p>
        </div>
        <Link to="/teacher/dashboard" className="btn btn-secondary">
          &larr; Back to Dashboard
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={handleSubmit} className="quiz-form">
        <div className="card">
          <div className="form-group">
            <label htmlFor="quizTitle">Quiz Title *</label>
            <input
              type="text"
              id="quizTitle"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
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
            disabled={saving}
          >
            {saving ? 'Saving Changes...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditQuiz;
