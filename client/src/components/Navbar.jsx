import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          QuizMaster
        </Link>

        <div className="navbar-links">
          {user ? (
            <>
              {user.role === 'teacher' ? (
                <>
                  <Link to="/teacher/dashboard">My Quizzes</Link>
                  <Link to="/teacher/quiz/create">Create Quiz</Link>
                  <Link to="/teacher/results">View Results</Link>
                </>
              ) : (
                <>
                  <Link to="/student/dashboard">Student Dashboard</Link>
                </>
              )}

              <span className="user-badge">
                {user.username} ({user.role})
              </span>

              <button onClick={handleLogout} className="btn-logout">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/">Home</Link>
              <Link to="/login">Login</Link>
              <Link to="/register" className="nav-btn-highlight">
                Register
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            className="btn-theme-toggle"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
