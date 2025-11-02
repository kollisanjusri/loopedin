// client/src/App.jsx

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';

// --- Layouts ---
import MainLayout from './components/Layout/MainLayout';
import AuthLayout from './components/Layout/AuthLayout';

// --- Pages ---
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import TaskPage from './pages/TaskPage';
import NotesPage from './pages/NotesPage';
import ProfilePage from './pages/ProfilePage';
import DailyLoopPage from './pages/DailyLoopPage';
import LearningZonePage from './pages/LearningZonePage';
import ResourcePage from './pages/ResourcePage'; // --- 1. IMPORT NEW PAGE ---

// PrivateRoute component (unchanged)
const PrivateRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore((state) => state);
  return isAuthenticated ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <Routes>
      {/* --- Protected Routes (Must be logged in) --- */}
      <Route
        path="/"
        element={
          <PrivateRoute>
            <MainLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="tasks" element={<TaskPage />} />
        <Route path="notes" element={<NotesPage />} />
        <Route path="news" element={<DailyLoopPage />} />
        <Route path="learn" element={<LearningZonePage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="resources" element={<ResourcePage />} /> {/* --- 2. ADD NEW ROUTE --- */}
      </Route>

      {/* --- Public Routes (Auth) --- */}
      <Route path="/" element={<AuthLayout />}>
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
      </Route>
    </Routes>
  );
}

export default App;