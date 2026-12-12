import React, { useState, useEffect } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { resultAPI } from '../services/api';

const QuizResult = () => {
  const { id } = useParams();
  const location = useLocation();

  const [result, setResult] = useState(location.state?.result || null);
  const [loading, setLoading] = useState(!result);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!result && id) {
      const fetchResult = async () => {
        try {
          setLoading(true);
          const res = await resultAPI.getById(id);
          if (res.data.success) {
            setResult(res.data.result);
          }
        } catch (err) {
          setError(err.message || 'Could not fetch quiz result.');
        } finally {
          setLoading(false);
        }
      };

      fetchResult();
    }
  }, [id, result]);

  if (loading) {
    return (
      <div className="page-container">
        <p className="loading-text">Loading your test score...</p>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="page-container">
        <div className="card">
          <div className="alert alert-error">{error || 'Result not found.'}</div>
          <Link to="/student/dashboard" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            &larr; Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const percentage = Math.round((result.score / result.totalMarks) * 100);

  return (
    <div className="page-container">
      <div className="result-card">
        {location.state?.autoSubmitted && (
          <div className="alert alert-error" style={{ textAlign: 'left' }}>
            Time expired! Your quiz was automatically submitted.
          </div>
        )}
        <div className="result-header">
          <div className="result-icon">&#127942;</div>
          <h2>Quiz Completed!</h2>
          <p className="text-muted">
            {result.quizTitle || result.quizId?.title || 'Your Quiz'}
          </p>
        </div>

        <div className="score-display-box">
          <div className="score-big">
            {result.score} <span className="score-divider">/</span> {result.totalMarks}
          </div>
          <div className="score-percentage">
            Percentage: <strong>{percentage}%</strong>
          </div>
          <p className="score-feedback">
            {percentage >= 75
              ? 'Excellent performance! You mastered this quiz.'
              : percentage >= 50
              ? 'Good effort! You passed the quiz.'
              : 'Keep practicing to improve your score next time.'}
          </p>
        </div>

        <div className="result-info-grid">
          <div className="info-box">
            <span className="info-label">Obtained Marks</span>
            <span className="info-val">{result.score}</span>
          </div>
          <div className="info-box">
            <span className="info-label">Total Questions</span>
            <span className="info-val">{result.totalMarks}</span>
          </div>
          <div className="info-box">
            <span className="info-label">Status</span>
            <span className={`info-val ${percentage >= 50 ? 'text-success' : 'text-danger'}`}>
              {percentage >= 50 ? 'Passed' : 'Needs Review'}
            </span>
          </div>
        </div>

        <div className="result-actions">
          <Link to="/student/dashboard" className="btn btn-primary btn-lg">
            Back to Student Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
};

export default QuizResult;
