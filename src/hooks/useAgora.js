'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import AgoraRTC from 'agora-rtc-sdk-ng';

// Configure Agora SDK
AgoraRTC.setLogLevel(3); // Warning level

/**
 * Custom hook for Agora Web SDK video calling
 * Handles joining/leaving channels, managing tracks, and remote users
 */
export function useAgora() {
  const clientRef = useRef(null);
  const localAudioTrackRef = useRef(null);
  const localVideoTrackRef = useRef(null);
  const joinedRef = useRef(false);
  
  const [localVideoTrack, setLocalVideoTrack] = useState(null);
  const [localAudioTrack, setLocalAudioTrack] = useState(null);
  const [remoteUsers, setRemoteUsers] = useState([]);
  const [isJoined, setIsJoined] = useState(false);
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(false);
  const [connectionState, setConnectionState] = useState('DISCONNECTED');

  // Initialize client once
  useEffect(() => {
    if (!clientRef.current) {
      clientRef.current = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });
    }
    
    const client = clientRef.current;

    const handleUserPublished = async (user, mediaType) => {
      try {
        await client.subscribe(user, mediaType);
        
        if (mediaType === 'video') {
          setRemoteUsers(prev => {
            const exists = prev.find(u => u.uid === user.uid);
            if (exists) {
              return prev.map(u => u.uid === user.uid ? user : u);
            }
            return [...prev, user];
          });
        }
        
        if (mediaType === 'audio') {
          user.audioTrack?.play();
        }
      } catch (error) {
        console.error('Failed to subscribe to user:', error);
      }
    };

    const handleUserUnpublished = (user, mediaType) => {
      if (mediaType === 'video') {
        setRemoteUsers(prev => 
          prev.map(u => u.uid === user.uid ? { ...u, videoTrack: null } : u)
        );
      }
    };

    const handleUserLeft = (user) => {
      setRemoteUsers(prev => prev.filter(u => u.uid !== user.uid));
    };

    const handleConnectionStateChange = (curState, prevState, reason) => {
      setConnectionState(curState);
      console.log(`Connection state: ${prevState} -> ${curState}, reason: ${reason}`);
      
      // If disconnected unexpectedly, update joined state
      if (curState === 'DISCONNECTED' && joinedRef.current) {
        joinedRef.current = false;
        setIsJoined(false);
      }
    };

    client.on('user-published', handleUserPublished);
    client.on('user-unpublished', handleUserUnpublished);
    client.on('user-left', handleUserLeft);
    client.on('connection-state-change', handleConnectionStateChange);

    return () => {
      client.off('user-published', handleUserPublished);
      client.off('user-unpublished', handleUserUnpublished);
      client.off('user-left', handleUserLeft);
      client.off('connection-state-change', handleConnectionStateChange);
    };
  }, []);

  /**
   * Clean up local tracks
   */
  const cleanupTracks = useCallback(() => {
    if (localAudioTrackRef.current) {
      localAudioTrackRef.current.stop();
      localAudioTrackRef.current.close();
      localAudioTrackRef.current = null;
    }
    if (localVideoTrackRef.current) {
      localVideoTrackRef.current.stop();
      localVideoTrackRef.current.close();
      localVideoTrackRef.current = null;
    }
    setLocalAudioTrack(null);
    setLocalVideoTrack(null);
  }, []);

  /**
   * Join an Agora channel
   * @param {string} appId - Agora App ID
   * @param {string} channel - Channel name
   * @param {string} token - RTC token
   * @param {number|string} uid - User ID
   */
  const join = useCallback(async (appId, channel, token, uid) => {
    const client = clientRef.current;
    
    if (!client) {
      throw new Error('Agora client not initialized');
    }

    // If already joined, leave first
    if (joinedRef.current) {
      console.log('Already in a channel, leaving first...');
      await leave();
    }

    try {
      // Join the channel
      await client.join(appId, channel, token, uid);
      joinedRef.current = true;
      setIsJoined(true);

      // Create local tracks
      const [audioTrack, videoTrack] = await AgoraRTC.createMicrophoneAndCameraTracks(
        { encoderConfig: 'speech_low_quality' },
        { encoderConfig: '480p_1' }
      );

      localAudioTrackRef.current = audioTrack;
      localVideoTrackRef.current = videoTrack;
      setLocalAudioTrack(audioTrack);
      setLocalVideoTrack(videoTrack);

      // Publish local tracks
      await client.publish([audioTrack, videoTrack]);
      
      console.log('Joined channel successfully:', channel);
    } catch (error) {
      console.error('Failed to join channel:', error);
      joinedRef.current = false;
      setIsJoined(false);
      cleanupTracks();
      throw error;
    }
  }, [cleanupTracks]);

  /**
   * Leave the current channel
   */
  const leave = useCallback(async () => {
    const client = clientRef.current;
    
    // Clean up tracks first
    cleanupTracks();
    
    // Only try to leave if we think we're joined
    if (joinedRef.current && client) {
      try {
        await client.leave();
        console.log('Left channel successfully');
      } catch (error) {
        // Ignore errors when leaving - might already be disconnected
        console.log('Leave channel result:', error?.message || 'OK');
      }
    }
    
    joinedRef.current = false;
    setIsJoined(false);
    setRemoteUsers([]);
    setIsAudioMuted(false);
    setIsVideoMuted(false);
  }, [cleanupTracks]);

  /**
   * Toggle audio mute
   */
  const toggleAudio = useCallback(async () => {
    const audioTrack = localAudioTrackRef.current;
    if (!audioTrack) return;
    
    const newMuted = !isAudioMuted;
    await audioTrack.setEnabled(!newMuted);
    setIsAudioMuted(newMuted);
  }, [isAudioMuted]);

  /**
   * Toggle video mute
   */
  const toggleVideo = useCallback(async () => {
    const videoTrack = localVideoTrackRef.current;
    if (!videoTrack) return;
    
    const newMuted = !isVideoMuted;
    await videoTrack.setEnabled(!newMuted);
    setIsVideoMuted(newMuted);
  }, [isVideoMuted]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Use refs for cleanup to avoid stale closure issues
      if (localAudioTrackRef.current) {
        localAudioTrackRef.current.stop();
        localAudioTrackRef.current.close();
      }
      if (localVideoTrackRef.current) {
        localVideoTrackRef.current.stop();
        localVideoTrackRef.current.close();
      }
      if (joinedRef.current && clientRef.current) {
        clientRef.current.leave().catch(() => {});
      }
    };
  }, []);

  return {
    client: clientRef.current,
    localVideoTrack,
    localAudioTrack,
    remoteUsers,
    isJoined,
    isAudioMuted,
    isVideoMuted,
    connectionState,
    join,
    leave,
    toggleAudio,
    toggleVideo,
  };
}

export default useAgora;
