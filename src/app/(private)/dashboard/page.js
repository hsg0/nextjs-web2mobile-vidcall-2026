'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { callsAPI } from '@/lib/api';

export default function DashboardPage() {
  const { user } = useAuth();
  const [callHistory, setCallHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadCallHistory();
  }, []);

  const loadCallHistory = async () => {
    try {
      const response = await callsAPI.history({ limit: 10 });
      if (response.success) {
        setCallHistory(response.data || []);
      }
    } catch (error) {
      console.error('Failed to load call history:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '-';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'var(--color-success)';
      case 'missed': return 'var(--color-danger)';
      case 'rejected': return 'var(--color-warning)';
      default: return 'var(--color-muted)';
    }
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h1>Welcome, {user?.name || 'User'}</h1>
          <p className="subtitle">Web-to-Mobile Video Calling</p>
        </div>
        <Link href="/caller" className="primary-btn">
          <span>📞</span> Make a Call
        </Link>
      </div>

      <div className="dashboard-grid">
        {/* User Info Card */}
        <div className="dashboard-card user-card">
          <h3>Your Profile</h3>
          <div className="user-info">
            <div className="info-row">
              <span className="label">Name</span>
              <span className="value">{user?.name}</span>
            </div>
            <div className="info-row">
              <span className="label">Email</span>
              <span className="value">{user?.email}</span>
            </div>
            <div className="info-row">
              <span className="label">ID</span>
              <span className="value code">{user?.userNanoId || user?._id}</span>
            </div>
          </div>
        </div>

        {/* Quick Actions Card */}
        <div className="dashboard-card actions-card">
          <h3>Quick Actions</h3>
          <div className="actions-grid">
            <Link href="/caller" className="action-item">
              <span className="action-icon">📞</span>
              <span>New Call</span>
            </Link>
            <button onClick={loadCallHistory} className="action-item">
              <span className="action-icon">🔄</span>
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </div>

      {/* Call History */}
      <div className="dashboard-card history-card">
        <h3>Recent Calls</h3>
        
        {isLoading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <span>Loading history...</span>
          </div>
        ) : callHistory.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">📭</span>
            <p>No calls yet</p>
            <Link href="/caller" className="secondary-btn">Make your first call</Link>
          </div>
        ) : (
          <table className="history-table">
            <thead>
              <tr>
                <th>Callee</th>
                <th>Status</th>
                <th>Duration</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {callHistory.map((call) => (
                <tr key={call.callId || call._id}>
                  <td className="callee-cell">
                    <span className="callee-name">{call.calleeName || 'Unknown'}</span>
                    <span className="callee-email">{call.calleeEmail}</span>
                  </td>
                  <td>
                    <span 
                      className="status-badge" 
                      style={{ backgroundColor: getStatusColor(call.status) + '20', color: getStatusColor(call.status) }}
                    >
                      {call.status}
                    </span>
                  </td>
                  <td>{formatDuration(call.duration)}</td>
                  <td className="time-cell">{formatDate(call.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

