import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Layout/Navbar';
import Sidebar from './components/Layout/Sidebar';
import ChatWindow from './components/Chat/ChatWindow';
import Login from './components/Auth/Login';
import Signup from './components/Auth/Signup';
import Profile from './components/Profile/Profile';
import VerifyOTP from './components/Auth/VerifyOTP';
import NotificationToasts from './components/Layout/NotificationToasts';
import { useNotification } from './context/NotificationContext';
import './App.scss';

// Protected Route Guard (For verified authenticated accounts)
const ProtectedRoute = ({ children }) => {
  const { authUser } = useAuth();

  if (!authUser) {
    return <Navigate to="/login" replace />;
  }

  // If user is registered but not verified, force OTP verification
  if (!authUser.isVerified) {
    return <Navigate to="/verify" replace />;
  }

  return children;
};

// Public Route Guard (Redirect to home or verify screen if already authenticated)
const PublicRoute = ({ children }) => {
  const { authUser } = useAuth();

  if (authUser) {
    if (!authUser.isVerified) {
      return <Navigate to="/verify" replace />;
    }
    return <Navigate to="/" replace />;
  }

  return children;
};

// OTP Verification Route Guard
const VerifyRoute = ({ children }) => {
  const { authUser } = useAuth();

  // If user is already authenticated and verified, redirect to home
  if (authUser && authUser.isVerified) {
    return <Navigate to="/" replace />;
  }

  return children;
};

// Main Chat Dashboard Screen
const ChatDashboard = () => {
  const [selectedUser, setSelectedUser] = useState(null);
  const { contacts, clearUnreadCount, setActiveChatId } = useNotification();

  // Listen to selection event triggered by clicking a notification toast/alert
  React.useEffect(() => {
    const handleSelectChatUser = (e) => {
      const targetUserId = e.detail;
      const targetUser = contacts.find((c) => c._id === targetUserId);
      if (targetUser) {
        setSelectedUser(targetUser);
      }
    };

    window.addEventListener('select-chat-user', handleSelectChatUser);
    return () => {
      window.removeEventListener('select-chat-user', handleSelectChatUser);
    };
  }, [contacts]);

  // Sync activeChatId to mute incoming chimes and clear notifications for this user
  React.useEffect(() => {
    const activeId = selectedUser?._id || null;
    setActiveChatId(activeId);
    if (activeId) {
      clearUnreadCount(activeId);
    }
  }, [selectedUser, setActiveChatId, clearUnreadCount]);

  return (
    <div className="chat-layout animate-fade-in">
      <div className={`sidebar-wrapper ${selectedUser ? 'hidden-mobile' : 'visible-mobile'}`}>
        <Sidebar selectedUser={selectedUser} onSelectUser={setSelectedUser} />
      </div>
      <div className={`chat-wrapper ${!selectedUser ? 'hidden-mobile' : 'visible-mobile'}`}>
        <ChatWindow selectedUser={selectedUser} onBack={() => setSelectedUser(null)} />
      </div>
    </div>
  );
};

const App = () => {
  const { authUser, isCheckingAuth } = useAuth();

  if (isCheckingAuth) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading application...</p>
      </div>
    );
  }

  return (
    <div className="app-layout">
      {authUser && authUser.isVerified && <Navbar />}
      <main className="app-main">
        <Routes>
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <ChatDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />
          <Route
            path="/signup"
            element={
              <PublicRoute>
                <Signup />
              </PublicRoute>
            }
          />
          <Route
            path="/verify"
            element={
              <VerifyRoute>
                <VerifyOTP />
              </VerifyRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <NotificationToasts />
    </div>
  );
};

export default App;
