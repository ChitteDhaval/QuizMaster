import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="page-container home-page">
      <div className="home-card">
        <h1 className="home-title">Welcome to QuizMaster</h1>
        <p className="home-description">
          An interactive Online Quiz Platform designed for colleges and classrooms.
          Teachers can easily create and manage custom quizzes, while students can join
          using unique quiz codes and test their knowledge with instant grading.
        </p>

        {user ? (
          <div className="home-user-box">
            <p>
              You are logged in as <strong>{user.username}</strong> ({user.role}).
            </p>
            <Link
              to={user.role === 'teacher' ? '/teacher/dashboard' : '/student/dashboard'}
              className="btn btn-primary"
            >
              Go to Your Dashboard
            </Link>
          </div>
        ) : (
          <div className="home-actions">
            <Link to="/login" className="btn btn-primary">
              Login
            </Link>
            <Link to="/register" className="btn btn-secondary">
              Register
            </Link>
          </div>
        )}

        <div className="home-features">
          <div className="feature-box">
            <h3>For Teachers</h3>
            <p>Create quizzes with multiple-choice questions, share unique codes with students, and track results.</p>
          </div>
          <div className="feature-box">
            <h3>For Students</h3>
            <p>Enter your teacher's quiz code to join, answer questions, and view your marks immediately after submission.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
