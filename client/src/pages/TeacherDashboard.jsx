import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { quizAPI } from '../services/api';
import { formatQuizTimerLabel } from '../utils/timerHelpers';

const TeacherDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Fetch quizzes created by this teacher
  const fetchMyQuizzes = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await quizAPI.getMyQuizzes();
      if (res.data.success) {
        setQuizzes(res.data.quizzes);
      }
    } catch (err) {
      setError(err.message || 'Failed to load quizzes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyQuizzes();
  }, []);

  // Handle quiz deletion
  const handleDeleteQuiz = async (id, title) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete the quiz "${title}"? This will also remove any student submissions for this quiz.`
    );
    if (!confirmDelete) return;

    try {
      const res = await quizAPI.delete(id);
      if (res.data.success) {
        setSuccess(`Quiz "${title}" deleted successfully.`);
        setQuizzes(quizzes.filter((q) => q._id !== id));
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      alert(err.message || 'Failed to delete quiz.');
    }
  };

  return (
    <div className="page-container dashboard-page">
      {/* Welcome Header */}
      <div className="dashboard-header">
        <div>
          <h2>Welcome, {user?.username}! (Teacher)</h2>
          <p className="text-muted">Manage your quizzes, share codes with students, and review test results.</p>
        </div>
        <div className="dashboard-top-actions">
          <Link to="/teacher/quiz/create" className="btn btn-primary">
            + Create New Quiz
          </Link>
          <Link to="/teacher/results" className="btn btn-secondary">
            View Student Results
          </Link>
          <button onClick={() => { logout(); navigate('/login'); }} className="btn btn-outline">
            Logout
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* My Quizzes Section */}
      <div className="card">
        <div className="card-header-flex">
          <h3>My Quizzes ({quizzes.length})</h3>
          <button onClick={fetchMyQuizzes} className="btn btn-sm btn-outline">
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="loading-text">Loading your quizzes...</p>
        ) : quizzes.length === 0 ? (
          <div className="empty-state">
            <p>You have not created any quizzes yet.</p>
            <Link to="/teacher/quiz/create" className="btn btn-primary btn-sm" style={{ marginTop: '0.75rem' }}>
              Create Your First Quiz
            </Link>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="simple-table">
              <thead>
                <tr>
                  <th>Quiz Title</th>
                  <th>Quiz Code (Share with Students)</th>
                  <th>Questions</th>
                  <th>Time Limit</th>
                  <th>Created Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {quizzes.map((quiz) => (
                  <tr key={quiz._id}>
                    <td style={{ fontWeight: '600' }}>{quiz.title}</td>
                    <td>
                      <span className="quiz-code-badge">{quiz.quizCode}</span>
                    </td>
                    <td>{quiz.questions?.length || 0}</td>
                    <td>{formatQuizTimerLabel(quiz)}</td>
                    <td>{new Date(quiz.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div className="table-actions">
                        <Link
                          to={`/teacher/quiz/edit/${quiz._id}`}
                          className="btn btn-sm btn-secondary"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDeleteQuiz(quiz._id, quiz.title)}
                          className="btn btn-sm btn-danger"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherDashboard;
