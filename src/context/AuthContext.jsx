import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [authUser, setAuthUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('chat-token') || null);
  const [tempVerifyEmail, setTempVerifyEmail] = useState(localStorage.getItem('temp-verify-email') || null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

  useEffect(() => {
    const checkAuth = async () => {
      if (!token) {
        setAuthUser(null);
        setIsCheckingAuth(false);
        return;
      }

      try {
        const res = await fetch(`${API_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        
        if (res.ok) {
          const data = await res.json();
          setAuthUser(data);
        } else {
          logout();
        }
      } catch (error) {
        console.error('Error checking auth:', error);
        setAuthUser(null);
      } finally {
        setIsCheckingAuth(false);
      }
    };

    checkAuth();
  }, [token]);

  const login = async (email, password) => {
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        // If account is unverified, trigger redirect state
        if (res.status === 403 || data.isVerified === false) {
          localStorage.setItem('temp-verify-email', data.email || email);
          setTempVerifyEmail(data.email || email);
          const err = new Error(data.message || 'Verification required');
          err.isVerified = false;
          err.email = data.email || email;
          err.debugOtp = data.debugOtp;
          throw err;
        }
        throw new Error(data.message || 'Login failed');
      }

      localStorage.setItem('chat-token', data.token);
      setToken(data.token);
      setAuthUser(data);
      return data;
    } catch (error) {
      throw error;
    }
  };

  const signup = async (name, email, password, confirmPassword) => {
    try {
      const res = await fetch(`${API_URL}/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password, confirmPassword }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Signup failed');
      }

      // Check if registration requests OTP verification
      if (data.isVerified === false) {
        localStorage.setItem('temp-verify-email', data.email);
        setTempVerifyEmail(data.email);
        return data;
      }

      localStorage.setItem('chat-token', data.token);
      setToken(data.token);
      setAuthUser(data);
      return data;
    } catch (error) {
      throw error;
    }
  };

  const verifyOTP = async (email, otp) => {
    try {
      const res = await fetch(`${API_URL}/auth/verify-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, otp }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Verification failed');
      }

      // Verification successful, clear temp state and set token
      localStorage.removeItem('temp-verify-email');
      setTempVerifyEmail(null);

      localStorage.setItem('chat-token', data.token);
      setToken(data.token);
      setAuthUser(data);
      return data;
    } catch (error) {
      throw error;
    }
  };

  const resendOTP = async (email) => {
    try {
      const res = await fetch(`${API_URL}/auth/resend-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to resend OTP');
      }
      return data;
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('chat-token');
    localStorage.removeItem('temp-verify-email');
    setToken(null);
    setAuthUser(null);
    setTempVerifyEmail(null);
  };

  const updateProfile = async (profileData) => {
    try {
      const res = await fetch(`${API_URL}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profileData),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to update profile');
      }

      setAuthUser(data);
      return data;
    } catch (error) {
      throw error;
    }
  };

  const value = {
    authUser,
    token,
    tempVerifyEmail,
    setTempVerifyEmail,
    isCheckingAuth,
    login,
    signup,
    logout,
    verifyOTP,
    resendOTP,
    updateProfile,
    API_URL,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
