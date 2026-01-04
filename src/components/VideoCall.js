'use client';

import { useEffect, useRef } from 'react';
import CallControls from './CallControls';

/**
 * Video Call Component
 * Displays local and remote video streams with call controls
 */
export function VideoCall({
  localVideoTrack,
  remoteUsers,
  isAudioMuted,
  isVideoMuted,
  onToggleAudio,
  onToggleVideo,
  onEndCall,
  calleeName,
  callDuration,
}) {
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);

  // Play local video track
  useEffect(() => {
    if (localVideoTrack && localVideoRef.current) {
      localVideoTrack.play(localVideoRef.current);
    }
    return () => {
      localVideoTrack?.stop();
    };
  }, [localVideoTrack]);

  // Play remote video track
  useEffect(() => {
    const remoteUser = remoteUsers[0];
    if (remoteUser?.videoTrack && remoteVideoRef.current) {
      remoteUser.videoTrack.play(remoteVideoRef.current);
    }
  }, [remoteUsers]);

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const hasRemoteUser = remoteUsers.length > 0;

  return (
    <div className="video-call-container">
      {/* Call Info Header */}
      <div className="call-header">
        <div className="call-info">
          <span className="callee-name">{calleeName}</span>
          {callDuration !== undefined && (
            <span className="call-duration">{formatDuration(callDuration)}</span>
          )}
        </div>
      </div>

      {/* Video Streams */}
      <div className="video-streams">
        {/* Remote Video (Main) */}
        <div className={`remote-video-container ${!hasRemoteUser ? 'waiting' : ''}`}>
          {hasRemoteUser ? (
            <div ref={remoteVideoRef} className="remote-video" />
          ) : (
            <div className="remote-video-placeholder">
              <div className="avatar-large">
                {calleeName?.[0]?.toUpperCase() || '?'}
              </div>
              <span className="connecting-text">Connecting...</span>
            </div>
          )}
        </div>

        {/* Local Video (PiP) */}
        <div className={`local-video-container ${isVideoMuted ? 'video-off' : ''}`}>
          {!isVideoMuted ? (
            <div ref={localVideoRef} className="local-video" />
          ) : (
            <div className="local-video-placeholder">
              <span>Camera Off</span>
            </div>
          )}
        </div>
      </div>

      {/* Call Controls */}
      <div className="call-controls-wrapper">
        <CallControls
          isAudioMuted={isAudioMuted}
          isVideoMuted={isVideoMuted}
          onToggleAudio={onToggleAudio}
          onToggleVideo={onToggleVideo}
          onEndCall={onEndCall}
        />
      </div>
    </div>
  );
}

export default VideoCall;

