import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('access_token');
    const savedUser = localStorage.getItem('user');
    
    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        console.error('Error parsing saved user:', error);
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (credentials) => {
    try {
      setError(null);
      const response = await authAPI.login(credentials);
      const { user: userData, access, refresh } = response.data;
      
      localStorage.setItem('access_token', access);
      localStorage.setItem('refresh_token', refresh);
      localStorage.setItem('user', JSON.stringify(userData));
      
      setUser(userData);
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Login failed';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const register = async (userData) => {
    try {
      setError(null);
      const payload = {
        username: userData.username,
        email: userData.email,
        first_name: userData.first_name,
        last_name: userData.last_name,
        password: userData.password,
        confirm_password: userData.confirmPassword,
        // Only include department if provided
        ...(userData.department ? { department: userData.department } : {}),
      };
      const response = await authAPI.register(payload);
      const { user: newUser, access, refresh } = response.data;
      
      localStorage.setItem('access_token', access);
      localStorage.setItem('refresh_token', refresh);
      localStorage.setItem('user', JSON.stringify(newUser));
      
      setUser(newUser);
      return { success: true };
    } catch (error) {
      const serverData = error.response?.data;

      // Build a fieldErrors map like { username: '...', password: '...', non_field_errors: '...' }
      let fieldErrors = {};
      if (serverData && typeof serverData === 'object') {
        Object.entries(serverData).forEach(([key, val]) => {
          if (Array.isArray(val)) {
            fieldErrors[key] = val[0];
          } else if (typeof val === 'string') {
            fieldErrors[key] = val;
          } else if (val && typeof val === 'object') {
            // nested errors (rare)
            const nestedFirstKey = Object.keys(val)[0];
            const nestedVal = val[nestedFirstKey];
            fieldErrors[key] = Array.isArray(nestedVal) ? nestedVal[0] : String(nestedVal);
          }
        });
      }

      // Prefer non_field_errors/detail/message as the top-level error
      let errorMessage = fieldErrors.non_field_errors || serverData?.detail || serverData?.message;
      if (!errorMessage && Object.keys(fieldErrors).length > 0) {
        const firstKey = Object.keys(fieldErrors)[0];
        errorMessage = fieldErrors[firstKey];
      }
      if (!errorMessage) errorMessage = 'Registration failed';

      console.debug('Auth.register error payload:', serverData, 'parsed fieldErrors:', fieldErrors);
      setError(errorMessage);
      return { success: false, error: errorMessage, fieldErrors, raw: serverData };
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user');
      setUser(null);
      setError(null);
    }
  };

  const updateProfile = async (userData) => {
    try {
      setError(null);
      const response = await authAPI.updateProfile(userData);
      const updatedUser = response.data.user;
      
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Profile update failed';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const clearError = () => {
    setError(null);
  };

  const isAuthenticated = !!user;
  const isAdmin = user?.role === 'admin';
  const isManager = user?.role === 'manager';
  const isEmployee = user?.role === 'employee';
  const isViewer = user?.role === 'viewer';
  
  const canManageUsers = isAdmin;
  const canAssignTasks = isAdmin || isManager;
  const canEditTasks = isAdmin || isManager;
  const canDeleteTasks = isAdmin;
  const canViewAllTasks = isAdmin || isManager || isViewer;

  const value = {
    user,
    loading,
    error,
    isAuthenticated,
    isAdmin,
    isManager,
    isEmployee,
    isViewer,
    canManageUsers,
    canAssignTasks,
    canEditTasks,
    canDeleteTasks,
    canViewAllTasks,
    login,
    register,
    logout,
    updateProfile,
    clearError,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}; 