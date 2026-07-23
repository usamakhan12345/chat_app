import React, { useState, useEffect } from 'react';
import { Search, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import UserList from '../Chat/UserList';
import './Sidebar.scss';

const Sidebar = ({ selectedUser, onSelectUser }) => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const { token, API_URL } = useAuth();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch(`${API_URL}/users`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (res.ok) {
          const data = await res.json();
          setUsers(data);
        }
      } catch (error) {
        console.error('Failed to fetch users:', error);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchUsers();
    }
  }, [token, API_URL]);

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
        {loading ? (
          <div className="sidebar-loading">Loading contacts...</div>
        ) : (
          <UserList
            users={users}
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
