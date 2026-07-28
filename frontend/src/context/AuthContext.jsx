import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const cached = localStorage.getItem('user');
    return cached ? JSON.parse(cached) : null;
  });
  
  const [token, setToken] = useState(() => {
    return localStorage.getItem('token') || null;
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const login = async (username, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/api/auth/login', { username, password });
      const data = response.data;
      
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify({
        username: data.username,
        fullName: data.fullName,
        role: data.role,
        schoolId: data.schoolId,
        schoolName: data.schoolName
      }));
      
      setToken(data.token);
      setUser({
        username: data.username,
        fullName: data.fullName,
        role: data.role,
        schoolId: data.schoolId,
        schoolName: data.schoolName
      });
      return { success: true };
    } catch (err) {
      const errMsg = err.response?.data || "Failed to log in. Please check connections.";
      setError(errMsg);
      return { success: false, message: errMsg };
    } finally {
      setLoading(false);
    }
  };

  const registerSchool = async (payload) => {
    setLoading(true);
    setError(null);
    try {
      await api.post('/api/auth/register/school', payload);
      return { success: true };
    } catch (err) {
      const errMsg = err.response?.data || "School registration failed.";
      setError(errMsg);
      return { success: false, message: errMsg };
    } finally {
      setLoading(false);
    }
  };

  const registerUser = async (payload) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/api/auth/register/user', payload);
      return { success: true, message: response.data };
    } catch (err) {
      const errMsg = err.response?.data || "User registration failed.";
      setError(errMsg);
      return { success: false, message: errMsg };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, error, login, registerSchool, registerUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
