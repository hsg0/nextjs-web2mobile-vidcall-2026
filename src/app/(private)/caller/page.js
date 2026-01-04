'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useAgora } from '@/hooks/useAgora';
import { callsAPI } from '@/lib/api';
import VideoCall from '@/components/VideoCall';

// Call states
const CALL_STATE = {
  IDLE: 'idle',
  SEARCHING: 'searching',
  CALLING: 'calling',
  IN_CALL: 'in_call',
  ENDED: 'ended',
};

export default function CallerPage() {
  const { user } = useAuth();
  
  const [callState, setCallState] = useState(CALL_STATE.IDLE);
  const [searchValue, setSearchValue] = useState('');
  const [searchResult, setSearchResult] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [callData, setCallData] = useState(null);
  const [error, setError] = useState(null);
  const [callDuration, setCallDuration] = useState(0);

  // Use refs to track current state in callbacks/timeouts
  const callStateRef = useRef(callState);
  const callDataRef = useRef(callData);
  const timeoutRef = useRef(null);

  // Keep refs in sync with state
  useEffect(() => {
    callStateRef.current = callState;
  }, [callState]);

  useEffect(() => {
    callDataRef.current = callData;
  }, [callData]);

  const {
    localVideoTrack,
    remoteUsers,
    isJoined,
    isAudioMuted,
    isVideoMuted,
    connectionState,
    join,
    leave,
    toggleAudio,
    toggleVideo,
  } = useAgora();

  // Call duration timer
  useEffect(() => {
    let interval;
    if (callState === CALL_STATE.IN_CALL) {
      interval = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [callState]);

  // Monitor for remote user joining (call answered)
  useEffect(() => {
    if (callState === CALL_STATE.CALLING && remoteUsers.length > 0) {
      // Clear the timeout since call was answered
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      setCallState(CALL_STATE.IN_CALL);
      setCallDuration(0);
    }
  }, [remoteUsers, callState]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Search for mobile user
  const handleSearch = async () => {
    if (!searchValue.trim()) {
      setError('Please enter an email or mobile user ID');
      return;
    }

    setError(null);
    setSearchResult(null);
    setCallState(CALL_STATE.SEARCHING);

    try {
      const response = await callsAPI.searchUser(searchValue.trim());
      
      if (response.success && response.data) {
        setSearchResult(response.data);
      } else {
        setError('User not found');
      }
    } catch (err) {
      setError(err.message || 'User not found');
    } finally {
      setCallState(CALL_STATE.IDLE);
    }
  };

  // End the call
  const handleEndCall = useCallback(async (isMissed = false) => {
    // Clear timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    const currentCallData = callDataRef.current;

    try {
      if (currentCallData?.callId) {
        if (isMissed) {
          await callsAPI.miss(currentCallData.callId);
        } else {
          await callsAPI.end(currentCallData.callId);
        }
      }
    } catch (err) {
      console.error('Failed to end call on server:', err);
    }

    await leave();
    setCallState(CALL_STATE.ENDED);
    
    // Reset after showing ended state
    setTimeout(() => {
      setCallState(CALL_STATE.IDLE);
      setSelectedUser(null);
      setCallData(null);
      setCallDuration(0);
      setError(null);
    }, 2000);
  }, [leave]);

  // Initiate a call
  const handleCall = useCallback(async (targetUser) => {
    // Clear any previous error
    setError(null);
    
    // Make sure we're not already in a call
    if (callStateRef.current !== CALL_STATE.IDLE) {
      console.warn('Already in a call or searching');
      return;
    }

    try {
      setSelectedUser(targetUser);
      setCallState(CALL_STATE.CALLING);

      // Call by email or mobileUserId
      const params = targetUser.email 
        ? { email: targetUser.email }
        : { mobileUserId: targetUser.mobileUserId };

      const response = await callsAPI.initiate(params);

      if (!response.success) {
        throw new Error(response.message || 'Failed to initiate call');
      }

      const { callId, channelName, appId, caller } = response.data;
      const newCallData = { callId, channelName, appId, ...caller };
      setCallData(newCallData);
      callDataRef.current = newCallData;

      // Join the Agora channel
      await join(appId, channelName, caller.rtcToken, caller.uid);

      // Set a timeout for unanswered calls (60 seconds)
      // Use ref to check current state
      timeoutRef.current = setTimeout(async () => {
        if (callStateRef.current === CALL_STATE.CALLING) {
          console.log('Call timeout - marking as missed');
          await handleEndCall(true);
        }
      }, 60000);

    } catch (err) {
      console.error('Failed to initiate call:', err);
      setError(err.message || 'Failed to start call');
      setCallState(CALL_STATE.IDLE);
      setSelectedUser(null);
      setCallData(null);
      // Make sure to leave if we partially joined
      await leave();
    }
  }, [join, leave, handleEndCall]);

  // Render based on call state
  const renderContent = () => {
    switch (callState) {
      case CALL_STATE.CALLING:
        return (
          <div className="calling-screen">
            <div className="calling-animation">
              <div className="pulse-ring"></div>
              <div className="caller-avatar">
                {selectedUser?.name?.[0]?.toUpperCase() || 
                 selectedUser?.email?.[0]?.toUpperCase() || '?'}
              </div>
            </div>
            <h2 className="calling-text">
              Calling {selectedUser?.name || selectedUser?.email}...
            </h2>
            <p className="calling-subtext">Waiting for answer</p>
            <button onClick={() => handleEndCall(true)} className="cancel-call-btn">
              Cancel
            </button>
          </div>
        );

      case CALL_STATE.IN_CALL:
        return (
          <VideoCall
            localVideoTrack={localVideoTrack}
            remoteUsers={remoteUsers}
            isAudioMuted={isAudioMuted}
            isVideoMuted={isVideoMuted}
            onToggleAudio={toggleAudio}
            onToggleVideo={toggleVideo}
            onEndCall={() => handleEndCall(false)}
            calleeName={selectedUser?.name || selectedUser?.email}
            callDuration={callDuration}
          />
        );

      case CALL_STATE.ENDED:
        return (
          <div className="call-ended-screen">
            <div className="ended-icon">📞</div>
            <h2>Call Ended</h2>
            <p>Duration: {Math.floor(callDuration / 60)}:{(callDuration % 60).toString().padStart(2, '0')}</p>
          </div>
        );

      default:
        return (
          <div className="caller-page">
            <div className="caller-header">
              <h1>Make a Call</h1>
              <p className="subtitle">Search for a mobile user by email or ID</p>
            </div>

            {error && (
              <div className="error-message">
                <span>⚠️</span> {error}
                <button onClick={() => setError(null)}>×</button>
              </div>
            )}

            {/* Search Section */}
            <div className="search-section">
              <div className="search-input-wrapper">
                <input
                  type="text"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="Enter email or mobile user ID"
                  className="search-input"
                />
                <button 
                  onClick={handleSearch} 
                  className="search-btn"
                  disabled={callState === CALL_STATE.SEARCHING}
                >
                  {callState === CALL_STATE.SEARCHING ? 'Searching...' : 'Search'}
                </button>
              </div>
            </div>

            {/* Search Result */}
            {searchResult && (
              <div className="search-result">
                <div className="user-card">
                  <div className="user-avatar">
                    {searchResult.name?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div className="user-info">
                    <span className="user-name">{searchResult.name}</span>
                    <span className="user-email">{searchResult.email}</span>
                    <span className={`user-status ${searchResult.isOnline ? 'online' : 'offline'}`}>
                      {searchResult.isOnline ? '● Online' : '○ Offline'}
                    </span>
                    {!searchResult.hasDevice && (
                      <span className="no-device-warning">
                        ⚠️ No device registered - user needs to open the app
                      </span>
                    )}
                  </div>
                  <button 
                    onClick={() => handleCall(searchResult)}
                    className="call-btn"
                    disabled={!searchResult.hasDevice || callState !== CALL_STATE.IDLE}
                  >
                    <span className="call-icon">📞</span>
                    Call
                  </button>
                </div>
              </div>
            )}

            {/* Connection Info */}
            <div className="connection-info">
              <p>Calling as: <strong>{user?.name || user?.email}</strong></p>
              <p className="connection-status">
                Status: <span className={connectionState === 'CONNECTED' ? 'connected' : 'disconnected'}>
                  {connectionState}
                </span>
              </p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="caller-container">
      {renderContent()}
    </div>
  );
}

// caller page component