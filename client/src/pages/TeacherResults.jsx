import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { resultAPI } from '../services/api';

const TeacherResults = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchResults = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await resultAPI.getTeacherResults();
      if (res.data.success) {
        setResults(res.data.results);
      }
    } catch (err) {
      setError(err.message || 'Failed to load student results.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResults();
  }, []);

  return (
    <div className="page-container">
      <div className="dashboard-header">
        <div>
          <h2>Student Quiz Results</h2>
          <p className="text-muted">Review scores and submissions from students across all your quizzes.</p>
        </div>
        <div className="dashboard-top-actions">
          <button onClick={fetchResults} className="btn btn-secondary btn-sm">
            Refresh Results
          </button>
          <Link to="/teacher/dashboard" className="btn btn-outline btn-sm">
            &larr; Back to Dashboard
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        {loading ? (
          <p className="loading-text">Loading student submissions...</p>
        ) : results.length === 0 ? (
          <div className="empty-state">
            <p>No student has submitted any of your quizzes yet.</p>
            <p className="text-muted" style={{ fontSize: '0.9rem', marginTop: '0.4rem' }}>
              Make sure to give your 6-character Quiz Code to students so they can take the quiz.
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="simple-table">
              <thead>
                <tr>
                  <th>Student Username</th>
                  <th>Quiz Title</th>
                  <th>Quiz Code</th>
                  <th>Obtained Marks</th>
                  <th>Total Marks</th>
                  <th>Percentage</th>
                  <th>Submitted At</th>
                </tr>
              </thead>
              <tbody>
                {results.map((res) => {
                  const percentage = Math.round((res.score / res.totalMarks) * 100);
                  return (
                    <tr key={res._id}>
                      <td style={{ fontWeight: '600' }}>
                        {res.studentId?.username || 'Unknown Student'}
                      </td>
                      <td>{res.quizId?.title || 'Untitled Quiz'}</td>
                      <td>
                        <span className="quiz-code-badge">
                          {res.quizId?.quizCode || 'N/A'}
                        </span>
                      </td>
                      <td className="score-obtained">
                        {res.score}
                      </td>
                      <td>{res.totalMarks}</td>
                      <td>
                        <span
                          className={`score-badge ${
                            percentage >= 50 ? 'score-pass' : 'score-fail'
                          }`}
                        >
                          {percentage}%
                        </span>
                      </td>
                      <td>{new Date(res.submittedAt).toLocaleString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherResults;
