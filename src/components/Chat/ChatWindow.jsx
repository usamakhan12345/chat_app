import React, { useState, useEffect } from 'react';
import { MessageSquare, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import './Chat.scss';

const ChatWindow = ({ selectedUser, onBack }) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const { authUser, token, API_URL } = useAuth();
  const { socket, onlineUsers } = useSocket();

  const isOnline = selectedUser ? onlineUsers.includes(selectedUser._id) : false;

  // Load message history when selectedUser changes
  useEffect(() => {
    const fetchMessages = async () => {
      if (!selectedUser) return;
      
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/messages/${selectedUser._id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (res.ok) {
          const data = await res.json();
          setMessages(data);
        }
      } catch (error) {
        console.error('Failed to load message history:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [selectedUser, token, API_URL]);

  // Listen for real-time messages via Socket.IO
  useEffect(() => {
    if (!socket || !selectedUser) return;

    const handleNewMessage = (newMessage) => {
      // Only append if message is from the user we are currently chatting with
      if (newMessage.senderId === selectedUser._id) {
        setMessages((prev) => [...prev, newMessage]);
      }
    };

    socket.on('newMessage', handleNewMessage);

    return () => {
      socket.off('newMessage', handleNewMessage);
    };
  }, [socket, selectedUser]);

  const handleSendMessage = async (text) => {
    if (!selectedUser) return;

    try {
      const res = await fetch(`${API_URL}/messages/send/${selectedUser._id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text }),
      });

      if (res.ok) {
        const data = await res.json();
        // Append the new message locally for the sender
        setMessages((prev) => [...prev, data]);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  // Default state when no conversation is active
  if (!selectedUser) {
    return (
      <div className="chat-window empty">
        <div className="empty-state-content animate-fade-in">
          <div className="icon-wrapper">
            <MessageSquare className="chat-welcome-icon" />
          </div>
          <h2>Welcome to Talkify</h2>
          <p>Select a contact from the sidebar list to start a private conversation.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-window active">
      <div className="chat-header glass">
        <div className="header-left">
          <button className="back-btn" onClick={onBack} title="Back to contacts">
            <ArrowLeft className="back-icon" />
          </button>
          
          <div className="user-profile-info">
            <div className="avatar-container">
              {selectedUser.profilePic ? (
                <img src={selectedUser.profilePic} alt={selectedUser.name} className="chat-avatar" />
              ) : (
                <div className="avatar chat-avatar-placeholder">
                  {selectedUser.name.charAt(0).toUpperCase()}
                </div>
              )}
              {isOnline && <span className="online-badge" />}
            </div>
            
            <div className="user-text-info">
              <span className="chat-user-name">{selectedUser.name}</span>
              <span className={`chat-user-status ${isOnline ? 'online' : 'offline'}`}>
                {isOnline ? 'online' : 'offline'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="chat-messages-container">
        {loading ? (
          <div className="chat-loading">Loading conversation history...</div>
        ) : (
          <MessageList messages={messages} selectedUser={selectedUser} />
        )}
      </div>

      <div className="chat-input-container">
        <MessageInput onSendMessage={handleSendMessage} />
      </div>
    </div>
  );
};

export default ChatWindow;
