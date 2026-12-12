import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import { quizAPI } from '../services/api';
import { formatCountdown, formatQuizTimerLabel } from '../utils/timerHelpers';

const TakeQuiz = () => {
  const { code } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(location.state?.quiz || null);
  const [answers, setAnswers] = useState({}); // { [questionIndex]: selectedOptionIndex }
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(null);
  const [loading, setLoading] = useState(!quiz);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Keep refs so automatic timer expiration always submits the latest answers once
  const answersRef = useRef({});
  const hasSubmittedRef = useRef(false);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  // If quiz data wasn't passed via navigate state, fetch it by code
  useEffect(() => {
    if (!quiz && code) {
      const fetchQuizByCode = async () => {
        try {
          setLoading(true);
          const res = await quizAPI.joinByCode(code.toUpperCase());
          if (res.data.success) {
            setQuiz(res.data.quiz);
          }
        } catch (err) {
          setError(err.message || 'Unable to join quiz. Please check code.');
        } finally {
          setLoading(false);
        }
      };

      fetchQuizByCode();
    }
  }, [code, quiz]);

  // Initialize countdown timer when quiz loads (or when moving to next question in 'question' mode)
  useEffect(() => {
    if (!quiz) return;

    if (quiz.timerMode === 'quiz') {
      setTimeLeft((quiz.quizTimeLimit || 10) * 60);
    } else if (quiz.timerMode === 'question') {
      setTimeLeft(quiz.questionTimeLimit || 30);
    } else {
      setTimeLeft(null);
    }
  }, [quiz]);

  // Core submission function (used by both manual Submit button and auto-submit on timeout)
  const submitQuizToBackend = useCallback(
    async (isAutoSubmit = false) => {
      if (!quiz || hasSubmittedRef.current) return;
      hasSubmittedRef.current = true;

      try {
        setSubmitting(true);
        setError('');
        const res = await quizAPI.submit(quiz._id, answersRef.current);

        if (res.data.success) {
          navigate(`/student/result/${res.data.result._id}`, {
            state: {
              result: res.data.result,
              autoSubmitted: isAutoSubmit,
            },
          });
        }
      } catch (err) {
        hasSubmittedRef.current = false;
        setError(err.message || 'Error submitting quiz. Please try again.');
        setSubmitting(false);
      }
    },
    [quiz, navigate]
  );

  // Countdown tick effect
  useEffect(() => {
    if (!quiz || quiz.timerMode === 'none' || timeLeft === null || submitting) {
      return;
    }

    if (timeLeft <= 0) {
      if (quiz.timerMode === 'quiz') {
        submitQuizToBackend(true);
      } else if (quiz.timerMode === 'question') {
        const isLastQuestion = currentQuestionIndex >= quiz.questions.length - 1;
        if (isLastQuestion) {
          submitQuizToBackend(true);
        } else {
          setCurrentQuestionIndex((prev) => prev + 1);
          setTimeLeft(quiz.questionTimeLimit || 30);
        }
      }
      return;
    }

    const intervalId = setInterval(() => {
      setTimeLeft((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);

    return () => clearInterval(intervalId);
  }, [quiz, timeLeft, currentQuestionIndex, submitting, submitQuizToBackend]);

  // Handle student selecting an option for a question
  const handleSelectOption = (qIndex, optionIndex) => {
    setAnswers((prev) => ({
      ...prev,
      [qIndex]: optionIndex,
    }));
  };

  // Move to next question in per-question timer mode
  const handleNextQuestion = () => {
    if (!quiz) return;
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setTimeLeft(quiz.questionTimeLimit || 30);
    }
  };

  // Manual Submit button handler
  const handleSubmitQuiz = async (e) => {
    e.preventDefault();
    setError('');

    const answeredCount = Object.keys(answers).length;
    const totalCount = quiz.questions.length;

    if (answeredCount < totalCount) {
      const confirmIncomplete = window.confirm(
        `You have only answered ${answeredCount} of ${totalCount} questions. Are you sure you want to submit?`
      );
      if (!confirmIncomplete) return;
    } else {
      const confirmSubmit = window.confirm(
        'Are you sure you want to submit your answers? You cannot retake this quiz once submitted.'
      );
      if (!confirmSubmit) return;
    }

    await submitQuizToBackend(false);
  };

  if (loading) {
    return (
      <div className="page-container">
        <p className="loading-text">Loading quiz questions...</p>
      </div>
    );
  }

  if (error && !quiz) {
    return (
      <div className="page-container">
        <div className="card">
          <div className="alert alert-error">{error}</div>
          <Link to="/student/dashboard" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            &larr; Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const isQuestionTimerMode = quiz.timerMode === 'question';
  const isQuizTimerMode = quiz.timerMode === 'quiz';
  const isLowTime =
    (isQuizTimerMode && timeLeft !== null && timeLeft <= 60) ||
    (isQuestionTimerMode && timeLeft !== null && timeLeft <= 5);

  const visibleQuestions = isQuestionTimerMode
    ? [{ question: quiz.questions[currentQuestionIndex], qIdx: currentQuestionIndex }]
    : quiz.questions.map((question, qIdx) => ({ question, qIdx }));

  const isLastQuestion = currentQuestionIndex >= quiz.questions.length - 1;

  return (
    <div className="page-container">
      {/* Quiz Information Banner */}
      <div className="dashboard-header">
        <div>
          <h2>{quiz.title}</h2>
          <p className="text-muted">
            Quiz Code: <strong>{quiz.quizCode}</strong> &bull; Total Questions: <strong>{quiz.questions.length}</strong> &bull; Mode: <strong>{formatQuizTimerLabel(quiz)}</strong>
          </p>
        </div>

        <div className="dashboard-top-actions" style={{ alignItems: 'center' }}>
          {timeLeft !== null && (
            <div className={`countdown-badge ${isLowTime ? 'countdown-warning' : ''}`}>
              {isQuestionTimerMode
                ? `Question Time: ${timeLeft}s`
                : `Time Left: ${formatCountdown(timeLeft)}`}
            </div>
          )}
          <Link to="/student/dashboard" className="btn btn-outline btn-sm">
            Cancel &amp; Exit
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmitQuiz} className="take-quiz-form">
        {visibleQuestions.map(({ question, qIdx }) => (
          <div key={question._id || qIdx} className="card question-card">
            <h4 className="take-question-title">
              Question {qIdx + 1} of {quiz.questions.length}: {question.questionText}
            </h4>

            <div className="options-selection-list">
              {question.options.map((optionText, optIdx) => {
                const isSelected = answers[qIdx] === optIdx;
                return (
                  <label
                    key={optIdx}
                    className={`option-choice ${isSelected ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name={`question-${qIdx}`}
                      value={optIdx}
                      checked={isSelected}
                      onChange={() => handleSelectOption(qIdx, optIdx)}
                    />
                    <span className="option-letter">
                      {String.fromCharCode(65 + optIdx)}.
                    </span>
                    <span className="option-content">{optionText}</span>
                  </label>
                );
              })}
            </div>
          </div>
        ))}

        <div className="quiz-submit-bar">
          <div className="answered-summary">
            Answered: <strong>{Object.keys(answers).length}</strong> of{' '}
            <strong>{quiz.questions.length}</strong> questions
          </div>

          {isQuestionTimerMode && !isLastQuestion ? (
            <button
              type="button"
              onClick={handleNextQuestion}
              className="btn btn-primary btn-lg"
            >
              Next Question &rarr;
            </button>
          ) : (
            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={submitting}
            >
              {submitting ? 'Submitting & Grading...' : 'Submit Quiz'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default TakeQuiz;
