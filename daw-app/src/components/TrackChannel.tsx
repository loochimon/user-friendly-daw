import React, { useRef } from 'react';
import './TrackChannel.css';

interface TrackChannelProps {
  track: any;
  onFileLoad: (file: File) => void;
  onVolumeChange: (volume: number) => void;
  onMute: () => void;
  onSolo: () => void;
  onEQChange: (band: 'low' | 'mid' | 'high', value: number) => void;
  onBrowseSamples: () => void;
}

const TrackChannel: React.FC<TrackChannelProps> = ({
  track,
  onFileLoad,
  onVolumeChange,
  onMute,
  onSolo,
  onEQChange,
  onBrowseSamples,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileLoad(file);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="track-channel">
      <div className="track-header">
        <h3>{track.name}</h3>
        <div className="track-status">
          {track.isLoaded ? (
            <span className="loaded">✓ Loaded</span>
          ) : (
            <span className="empty">Empty</span>
          )}
        </div>
      </div>

      <div className="file-loader">
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
        <button
          className="load-button"
          onClick={() => fileInputRef.current?.click()}
        >
          {track.isLoaded ? 'Replace' : 'Load Audio'}
        </button>
        <button
          className="browse-button"
          onClick={onBrowseSamples}
        >
          Browse Samples
        </button>
      </div>

      {track.isLoaded && (
        <div className="track-info">
          <span>{formatTime(track.currentTime)} / {formatTime(track.duration)}</span>
        </div>
      )}

      <div className="track-controls">
        <div className="button-group">
          <button
            className={`mute-button ${track.isMuted ? 'active' : ''}`}
            onClick={onMute}
          >
            M
          </button>
          <button
            className={`solo-button ${track.isSolo ? 'active' : ''}`}
            onClick={onSolo}
          >
            S
          </button>
        </div>

        <div className="volume-control">
          <label>Volume</label>
          <input
            type="range"
            min="0"
            max="100"
            value={track.volume}
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            className="volume-slider"
          />
          <span className="volume-value">{track.volume}%</span>
        </div>
      </div>

      <div className="eq-section">
        <h4>EQ</h4>
        <div className="eq-controls">
          <div className="eq-band">
            <label>Low</label>
            <input
              type="range"
              min="-20"
              max="20"
              value={track.lowGain}
              onChange={(e) => onEQChange('low', Number(e.target.value))}
              className="eq-slider"
            />
            <span>{track.lowGain > 0 ? '+' : ''}{track.lowGain}dB</span>
          </div>

          <div className="eq-band">
            <label>Mid</label>
            <input
              type="range"
              min="-20"
              max="20"
              value={track.midGain}
              onChange={(e) => onEQChange('mid', Number(e.target.value))}
              className="eq-slider"
            />
            <span>{track.midGain > 0 ? '+' : ''}{track.midGain}dB</span>
          </div>

          <div className="eq-band">
            <label>High</label>
            <input
              type="range"
              min="-20"
              max="20"
              value={track.highGain}
              onChange={(e) => onEQChange('high', Number(e.target.value))}
              className="eq-slider"
            />
            <span>{track.highGain > 0 ? '+' : ''}{track.highGain}dB</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrackChannel;