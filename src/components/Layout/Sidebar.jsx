import React, { useState } from 'react';
import { Search, Users } from 'lucide-react';
import { useNotification } from '../../context/NotificationContext';
import UserList from '../Chat/UserList';
import './Sidebar.scss';

const Sidebar = ({ selectedUser, onSelectUser }) => {
  const [search, setSearch] = useState('');
  const { contacts, loadingContacts } = useNotification();

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-title">
          <Users className="sidebar-title-icon" />
          <span>Contacts</span>
        </div>
        
        <div className="search-box">
          <Search className="search-icon" />
          <input
            type="text"
            className="input-field search-input"
            placeholder="Search contacts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="sidebar-content">
        {loadingContacts ? (
          <div className="sidebar-loading">Loading contacts...</div>
        ) : (
          <UserList
            users={contacts}
            selectedUser={selectedUser}
            onSelectUser={onSelectUser}
            search={search}
          />
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
