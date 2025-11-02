// client/src/components/Layout/ProtectedRoute.jsx

import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

const ProtectedRoute = () => {
  // 1. Get the user from our auth store
  const { user } = useAuthStore((state) => state);

  // 2. Check if the user is logged in
  if (user) {
    // 3. If yes, show the child component (e.g., DashboardPage)
    // 'Outlet' is the placeholder for the child page
    return <Outlet />;
  }

  // 4. If no, redirect them to the /login page
  // 'replace' stops them from using the "back" button to get in
  return <Navigate to="/login" replace />;
};

export default ProtectedRoute;