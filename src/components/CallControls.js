'use client';

/**
 * Call Controls Component
 * Provides mute, video toggle, and end call buttons
 */
export function CallControls({ 
  isAudioMuted, 
  isVideoMuted, 
  onToggleAudio, 
  onToggleVideo, 
  onEndCall,
  disabled = false 
}) {
  return (
    <div className="call-controls">
      {/* Mute Audio Button */}
      <button
        onClick={onToggleAudio}
        disabled={disabled}
        className={`control-btn ${isAudioMuted ? 'control-btn-muted' : 'control-btn-active'}`}
        title={isAudioMuted ? 'Unmute' : 'Mute'}
      >
        {isAudioMuted ? <MicrophoneSlashIcon /> : <MicrophoneIcon />}
      </button>

      {/* End Call Button */}
      <button
        onClick={onEndCall}
        disabled={disabled}
        className="control-btn control-btn-end"
        title="End Call"
      >
        <PhoneIcon />
      </button>

      {/* Toggle Video Button */}
      <button
        onClick={onToggleVideo}
        disabled={disabled}
        className={`control-btn ${isVideoMuted ? 'control-btn-muted' : 'control-btn-active'}`}
        title={isVideoMuted ? 'Turn on camera' : 'Turn off camera'}
      >
        {isVideoMuted ? <VideoCameraSlashIcon /> : <VideoCameraIcon />}
      </button>
    </div>
  );
}

// Simple SVG icons (no external dependencies)
function MicrophoneIcon() {
  return (
    <svg className="control-icon" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
      <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
    </svg>
  );
}

function MicrophoneSlashIcon() {
  return (
    <svg className="control-icon" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 11h-1.7c0 .74-.16 1.43-.43 2.05l1.23 1.23c.56-.98.9-2.09.9-3.28zm-4.02.17c0-.06.02-.11.02-.17V5c0-1.66-1.34-3-3-3S9 3.34 9 5v.18l5.98 5.99zM4.27 3L3 4.27l6.01 6.01V11c0 1.66 1.33 3 2.99 3 .22 0 .44-.03.65-.08l1.66 1.66c-.71.33-1.5.52-2.31.52-2.76 0-5.3-2.1-5.3-5.1H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c.91-.13 1.77-.45 2.54-.9L19.73 21 21 19.73 4.27 3z"/>
    </svg>
  );
}

function VideoCameraIcon() {
  return (
    <svg className="control-icon" viewBox="0 0 24 24" fill="currentColor">
      <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>
    </svg>
  );
}

function VideoCameraSlashIcon() {
  return (
    <svg className="control-icon" viewBox="0 0 24 24" fill="currentColor">
      <path d="M21 6.5l-4 4V7c0-.55-.45-1-1-1H9.82L21 17.18V6.5zM3.27 2L2 3.27 4.73 6H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.21 0 .39-.08.55-.18L19.73 21 21 19.73 3.27 2z"/>
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg className="control-icon" viewBox="0 0 24 24" fill="currentColor" style={{ transform: 'rotate(135deg)' }}>
      <path d="M20.01 15.38c-1.23 0-2.42-.2-3.53-.56-.35-.12-.74-.03-1.01.24l-1.57 1.97c-2.83-1.35-5.48-3.9-6.89-6.83l1.95-1.66c.27-.28.35-.67.24-1.02-.37-1.11-.56-2.3-.56-3.53 0-.54-.45-.99-.99-.99H4.19C3.65 3 3 3.24 3 3.99 3 13.28 10.73 21 20.01 21c.71 0 .99-.63.99-1.18v-3.45c0-.54-.45-.99-.99-.99z"/>
    </svg>
  );
}

export default CallControls;
