import React from 'react';
import { Navigate } from 'react-router-dom';
import { getToken, getUserRole } from '../utils/auth';

export default function ProtectedRoute({ children, requiredRole }){
  const token = getToken();
  const userRole = getUserRole();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && userRole !== requiredRole) {
    // Redirect to dashboard or a forbidden page if role doesn't match
    return <Navigate to="/" replace />; 
  }

  return children;
}
