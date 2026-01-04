'use client';

import { useState, useEffect } from 'react';
import { mobileUsersAPI } from '@/lib/api';

/**
 * User Selector Component
 * Displays list of available mobile users to call
 */
export function UserSelector({ onSelectUser, disabled = false }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await mobileUsersAPI.list();
      setUsers(response.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load users');
      console.error('Failed to fetch users:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="user-selector">
        <div className="user-selector-loading">
          <div className="loading-spinner"></div>
          <span>Loading users...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="user-selector">
        <div className="user-selector-error">
          <p>{error}</p>
          <button onClick={fetchUsers} className="retry-btn">
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="user-selector">
        <div className="user-selector-empty">
          <div className="empty-icon">📱</div>
          <h3>No Mobile Users Available</h3>
          <p>No mobile devices have registered yet. Open the mobile app to register a device.</p>
          <button onClick={fetchUsers} className="refresh-btn">
            Refresh
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="user-selector">
      <div className="user-selector-header">
        <h2>Available Users</h2>
        <button onClick={fetchUsers} className="refresh-btn-small" title="Refresh">
          ↻
        </button>
      </div>
      <ul className="user-list">
        {users.map((user) => (
          <li key={user.mobileUserId} className="user-item">
            <div className="user-info">
              <div className="user-avatar">
                {user.displayName?.[0]?.toUpperCase() || user.mobileUserId[0]?.toUpperCase()}
              </div>
              <div className="user-details">
                <span className="user-name">
                  {user.displayName || user.mobileUserId}
                </span>
                <span className={`user-status ${user.isOnline ? 'online' : 'offline'}`}>
                  {user.isOnline ? '● Online' : '○ Offline'}
                </span>
              </div>
            </div>
            <button
              onClick={() => onSelectUser(user)}
              disabled={disabled}
              className="call-btn"
            >
              <span className="call-icon">📞</span>
              Call
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default UserSelector;

