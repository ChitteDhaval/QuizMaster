import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { quizAPI, resultAPI } from '../services/api';

const StudentDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [quizCode, setQuizCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  // Fetch past quiz results for this student
  const fetchMyHistory = async () => {
    try {
      setHistoryLoading(true);
      const res = await resultAPI.getStudentResults();
      if (res.data.success) {
        setHistory(res.data.results);
      }
    } catch (err) {
      console.warn('Could not load student quiz history:', err.message);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    fetchMyHistory();
  }, []);

  // Handle joining a quiz by code
  const handleJoinQuiz = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedCode = quizCode.trim().toUpperCase();
    if (!trimmedCode) {
      setError('Please enter a 6-character quiz code.');
      return;
    }

    try {
      setLoading(true);
      // Validate code and check duplicate attempt via backend
      const res = await quizAPI.joinByCode(trimmedCode);

      if (res.data.success) {
        // Navigate to take quiz page with quiz data
        navigate(`/student/take-quiz/${trimmedCode}`, {
          state: { quiz: res.data.quiz },
        });
      }
    } catch (err) {
      setError(err.message || 'Invalid quiz code or error joining quiz.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container dashboard-page">
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h2>Welcome, {user?.username}! (Student)</h2>
          <p className="text-muted">Enter the Quiz Code provided by your teacher to begin your test.</p>
        </div>
        <button
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="btn btn-outline"
        >
          Logout
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Enter Quiz Code Box */}
      <div className="card join-card">
        <h3>Join an Online Quiz</h3>
        <p className="text-muted" style={{ marginBottom: '1.25rem' }}>
          Enter the 6-character unique Quiz Code given by your teacher (e.g. <code>QZ4892</code>).
        </p>

        <form onSubmit={handleJoinQuiz} className="join-form">
          <input
            type="text"
            value={quizCode}
            onChange={(e) => {
              setQuizCode(e.target.value.toUpperCase());
              setError('');
            }}
            placeholder="ENTER QUIZ CODE"
            maxLength={10}
            className="input-quiz-code"
            required
          />

          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? 'Validating Code...' : 'Join Quiz'}
          </button>
        </form>
      </div>

      {/* Student's Past Quiz Submissions */}
      <div className="card" style={{ marginTop: '2rem' }}>
        <div className="card-header-flex">
          <h3>My Quiz Submissions ({history.length})</h3>
          <button onClick={fetchMyHistory} className="btn btn-sm btn-outline">
            Refresh
          </button>
        </div>

        {historyLoading ? (
          <p className="loading-text">Loading your test history...</p>
        ) : history.length === 0 ? (
          <div className="empty-state">
            <p>You haven't submitted any quizzes yet.</p>
            <p className="text-muted" style={{ fontSize: '0.9rem', marginTop: '0.4rem' }}>
              Enter a quiz code above to take your first quiz!
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="simple-table">
              <thead>
                <tr>
                  <th>Quiz Title</th>
                  <th>Quiz Code</th>
                  <th>Obtained Marks</th>
                  <th>Total Marks</th>
                  <th>Percentage</th>
                  <th>Submitted At</th>
                </tr>
              </thead>
              <tbody>
                {history.map((item) => {
                  const percentage = Math.round((item.score / item.totalMarks) * 100);
                  return (
                    <tr key={item._id}>
                      <td style={{ fontWeight: '600' }}>
                        {item.quizId?.title || 'Quiz'}
                      </td>
                      <td>
                        <span className="quiz-code-badge">
                          {item.quizId?.quizCode || 'N/A'}
                        </span>
                      </td>
                      <td className="score-obtained">
                        {item.score}
                      </td>
                      <td>{item.totalMarks}</td>
                      <td>
                        <span
                          className={`score-badge ${
                            percentage >= 50 ? 'score-pass' : 'score-fail'
                          }`}
                        >
                          {percentage}%
                        </span>
                      </td>
                      <td>{new Date(item.submittedAt).toLocaleString()}</td>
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

export default StudentDashboard;
