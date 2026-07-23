import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MessageSquare, User, LogOut, MessageCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import './Navbar.scss';

const Navbar = () => {
  const { authUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar glass">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <MessageCircle className="logo-icon" />
          <span>Talkify</span>
        </Link>

        {authUser && (
          <div className="navbar-menu">
            <Link to="/" className="menu-item chat-link" title="Chat">
              <MessageSquare className="menu-icon" />
              <span className="menu-text">Chats</span>
            </Link>

            <Link to="/profile" className="menu-item profile-link" title="Profile">
              {authUser.profilePic ? (
                <img src={authUser.profilePic} alt="Profile" className="nav-avatar" />
              ) : (
                <div className="avatar nav-avatar-placeholder">
                  {authUser.name.charAt(0).toUpperCase()}
                </div>
              )}
              <span className="menu-text">{authUser.name.split(' ')[0]}</span>
            </Link>

            <button onClick={handleLogout} className="menu-item logout-btn" title="Logout">
              <LogOut className="menu-icon" />
              <span className="menu-text">Logout</span>
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
