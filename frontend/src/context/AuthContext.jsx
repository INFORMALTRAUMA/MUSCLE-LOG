import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from '../api/axios';
import toast from 'react-hot-toast';

const AuthContext = createContext();

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

const AuthProvider = ({ children }) => {
  console.log('AuthProvider mounted'); // DEBUG LOG
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // Set to true by default

  // Restore user profile on mount if token exists
  useEffect(() => {
    const restoreUser = async () => {
      const token = localStorage.getItem('token');
      console.log('Token in localStorage:', token); // DEBUG LOG
      if (token && !user) {
        setLoading(true);
        try {
          console.log('About to call /auth/me'); // DEBUG LOG
          const response = await axios.get('/auth/me');
          console.log('RESTORED USER:', response.data.user); // DEBUG LOG
          if (response.data && response.data.user) {
            setUser(response.data.user);
          } else {
            setUser(null);
            localStorage.removeItem('token');
          }
        } catch (error) {
          console.log('Error restoring user:', error); // DEBUG LOG
          setUser(null);
          localStorage.removeItem('token');
        } finally {
          setLoading(false);
        }
      } else {
        if (!token) {
          console.log('No token found in localStorage'); // DEBUG LOG
        }
        if (user) {
          console.log('User already set, skipping restore'); // DEBUG LOG
        }
      }
    };
    console.log('Calling restoreUser from useEffect'); // DEBUG LOG
    restoreUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signInWithEmail = async (email, password) => {
    setLoading(true);
    try {
      const response = await axios.post('/auth/login', { email, password });
      if (response.data.success) {
        localStorage.setItem('token', response.data.token);
        setUser(response.data.user);
        toast.success('Successfully signed in!');
        return response.data;
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to sign in');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signInWithMobileOrEmail = async (identifier, password) => {
    setLoading(true);
    try {
      const payload = identifier.includes('@')
        ? { email: identifier, password }
        : { mobile: identifier, password };
      const response = await axios.post('/auth/login', payload);
      if (response.data.success) {
        localStorage.setItem('token', response.data.token);
        setUser(response.data.user);
        toast.success('Successfully signed in!');
        return response.data;
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to sign in');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const registerWithEmail = async (email, password) => {
    setLoading(true);
    try {
      const response = await axios.post('/auth/register', { email, password });
      if (response.data.success) {
        localStorage.setItem('token', response.data.token);
        setUser(response.data.user);
        toast.success('Account created successfully!');
        return response.data;
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create account');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setUser(null);
    localStorage.removeItem('token');
    toast.success('Successfully signed out!');
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      signInWithEmail,
      signInWithMobileOrEmail,
      registerWithEmail,
      logout,
      setUser,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

// Helper to check if user profile is incomplete
const isProfileIncomplete = (user) => {
  if (!user) return true;
  return !user.name || !user.age || !user.gender || !user.height;
};

export { useAuth, AuthProvider, isProfileIncomplete };
