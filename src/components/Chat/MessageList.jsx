import React, { useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';

const MessageList = ({ messages, selectedUser }) => {
  const { authUser } = useAuth();
  const endOfMessagesRef = useRef(null);

  useEffect(() => {
    // Scroll to the bottom of the chat list on new messages
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const formatTime = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return '';
    }
  };

  return (
    <div className="message-list-container">
      {messages.length === 0 ? (
        <div className="empty-chat-state">
          <p>No messages yet. Say hello to {selectedUser.name}!</p>
        </div>
      ) : (
        messages.map((msg) => {
          const isSentByMe = msg.senderId === authUser._id;

          return (
            <div
              key={msg._id}
              className={`message-bubble-wrapper ${isSentByMe ? 'sent' : 'received'}`}
            >
              {!isSentByMe && (
                <div className="message-avatar-wrapper">
                  {selectedUser.profilePic ? (
                    <img
                      src={selectedUser.profilePic}
                      alt={selectedUser.name}
                      className="message-avatar"
                    />
                  ) : (
                    <div className="avatar message-avatar-placeholder">
                      {selectedUser.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
              )}
              
              <div className="message-bubble-content">
                <div className="message-text">{msg.text}</div>
                <div className="message-time">{formatTime(msg.createdAt)}</div>
              </div>
            </div>
          );
        })
      )}
      <div ref={endOfMessagesRef} />
    </div>
  );
};

export default MessageList;
