import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Loading from '../ui/loading';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  console.log('ProtectedRoute user:', user, 'loading:', loading, 'typeof user:', typeof user, 'user keys:', user && Object.keys(user)); // DEBUG LOG

  if (loading) {
    return <Loading />;
  }
  if (user === null && !loading) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return children;
};

export default ProtectedRoute; 