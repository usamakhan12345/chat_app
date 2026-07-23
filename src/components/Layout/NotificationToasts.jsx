import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '../../context/NotificationContext';
import './Notification.scss';

const NotificationToasts = ({ onSelectUser }) => {
  const { toasts } = useNotification();
  const navigate = useNavigate();

  if (toasts.length === 0) return null;

  const handleToastClick = (senderId) => {
    navigate('/');
    
    // Slight delay to allow navigation to complete before triggering state selection
    setTimeout(() => {
      if (onSelectUser) {
        // Find the user object inside the context list to pass it up
        // Wait, does the context have the contacts list? Yes, `contacts` is exposed!
        // Let's trigger a custom event or trigger selection.
        const customEvent = new CustomEvent('select-chat-user', { detail: senderId });
        window.dispatchEvent(customEvent);
      }
    }, 50);
  };

  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="toast-card glass"
          onClick={() => handleToastClick(toast.senderId)}
          title="Click to reply"
        >
          <div className="toast-avatar-container">
            {toast.profilePic ? (
              <img src={toast.profilePic} alt={toast.senderName} className="toast-avatar" />
            ) : (
              <div className="avatar toast-avatar-placeholder">
                {toast.senderName.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          
          <div className="toast-text-info">
            <span className="toast-sender">{toast.senderName}</span>
            <p className="toast-preview">{toast.text}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default NotificationToasts;
