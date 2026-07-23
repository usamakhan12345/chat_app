import React from 'react';
import { useSocket } from '../../context/SocketContext';
import { useNotification } from '../../context/NotificationContext';

const UserList = ({ users, selectedUser, onSelectUser, search }) => {
  const { onlineUsers } = useSocket();
  const { unreadCounts } = useNotification();

  const filteredUsers = users.filter((user) => {
    const searchStr = search.toLowerCase();
    return (
      user.name.toLowerCase().includes(searchStr) ||
      user.email.toLowerCase().includes(searchStr)
    );
  });

  return (
    <div className="user-list">
      {filteredUsers.length === 0 ? (
        <div className="no-users">No users found</div>
      ) : (
        filteredUsers.map((user) => {
          const isOnline = onlineUsers.includes(user._id);
          const isSelected = selectedUser?._id === user._id;
          const unreadCount = unreadCounts[user._id] || 0;

          return (
            <div
              key={user._id}
              className={`user-card ${isSelected ? 'active' : ''}`}
              onClick={() => onSelectUser(user)}
            >
              <div className="avatar-container">
                {user.profilePic ? (
                  <img src={user.profilePic} alt={user.name} className="user-avatar" />
                ) : (
                  <div className="avatar user-avatar-placeholder">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                )}
                {isOnline && <span className="online-badge" />}
              </div>

              <div className="user-info">
                <span className="user-name">{user.name}</span>
                <span className={`user-status ${isOnline ? 'online' : 'offline'}`}>
                  {isOnline ? 'online' : 'offline'}
                </span>
              </div>

              {unreadCount > 0 && (
                <span className="unread-badge animate-fade-in">
                  {unreadCount}
                </span>
              )}
            </div>
          );
        })
      )}
    </div>
  );
};

export default UserList;
