import React from 'react';
import './TransportControls.css';

interface TransportControlsProps {
  isPlaying: boolean;
  isLooping: boolean;
  currentTime: number;
  duration: number;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  onToggleLoop: () => void;
}

const TransportControls: React.FC<TransportControlsProps> = ({
  isPlaying,
  isLooping,
  currentTime,
  duration,
  onPlay,
  onPause,
  onStop,
  onToggleLoop,
}) => {
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 100);
    return `${mins}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  };

  return (
    <div className="transport-controls">
      <div className="transport-buttons">
        <button
          className="transport-button stop-button"
          onClick={onStop}
        >
          ⏹️
        </button>
        
        {isPlaying ? (
          <button
            className="transport-button pause-button"
            onClick={onPause}
          >
            ⏸️
          </button>
        ) : (
          <button
            className="transport-button play-button"
            onClick={onPlay}
          >
            ▶️
          </button>
        )}
        
        <button
          className={`transport-button loop-button ${isLooping ? 'active' : ''}`}
          onClick={onToggleLoop}
          title="Toggle Loop"
        >
          🔁
        </button>
      </div>

      <div className="time-display">
        <span className="current-time">{formatTime(currentTime)}</span>
        <span className="separator">/</span>
        <span className="total-time">{formatTime(duration)}</span>
      </div>

      <div className="playback-progress">
        <div 
          className="progress-bar"
          style={{
            width: duration > 0 ? `${(currentTime / duration) * 100}%` : '0%'
          }}
        />
      </div>
    </div>
  );
};

export default TransportControls;