import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import TeacherDashboard from './pages/TeacherDashboard';
import CreateQuiz from './pages/CreateQuiz';
import EditQuiz from './pages/EditQuiz';
import TeacherResults from './pages/TeacherResults';
import StudentDashboard from './pages/StudentDashboard';
import TakeQuiz from './pages/TakeQuiz';
import QuizResult from './pages/QuizResult';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
        <div className="app-layout">
          <Navbar />
          <main className="app-main">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Teacher Routes */}
              <Route
                path="/teacher/dashboard"
                element={
                  <ProtectedRoute allowedRole="teacher">
                    <TeacherDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/quiz/create"
                element={
                  <ProtectedRoute allowedRole="teacher">
                    <CreateQuiz />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/quiz/edit/:id"
                element={
                  <ProtectedRoute allowedRole="teacher">
                    <EditQuiz />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/results"
                element={
                  <ProtectedRoute allowedRole="teacher">
                    <TeacherResults />
                  </ProtectedRoute>
                }
              />

              {/* Student Routes */}
              <Route
                path="/student/dashboard"
                element={
                  <ProtectedRoute allowedRole="student">
                    <StudentDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/take-quiz/:code"
                element={
                  <ProtectedRoute allowedRole="student">
                    <TakeQuiz />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/result/:id"
                element={
                  <ProtectedRoute allowedRole="student">
                    <QuizResult />
                  </ProtectedRoute>
                }
              />

              {/* Catch-all redirect */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <footer className="footer">
            <div className="footer-content">
              <p>&copy; {new Date().getFullYear()} QuizMaster - Online Quiz Platform (College MERN Project)</p>
            </div>
          </footer>
        </div>
      </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
