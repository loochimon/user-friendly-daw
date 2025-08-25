import React, { useState, useEffect } from 'react';
import { AudioEngine } from '../utils/AudioEngine';
import { DrumSequencerEngine, DrumPattern } from '../utils/DrumSequencer';
import TrackChannel from './TrackChannel';
import DrumSequencer from './DrumSequencer';
import TransportControls from './TransportControls';
import SampleBrowser from './SampleBrowser';
import { DEFAULT_SAMPLES } from '../utils/sampleLibrary';
import './DAW.css';

declare global {
  interface Window {
    audioInitialized?: boolean;
  }
}

const DAW: React.FC = () => {
  const [audioEngine] = useState(() => new AudioEngine());
  const [drumSequencer] = useState(() => new DrumSequencerEngine());
  const [audioStarted, setAudioStarted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [tracks, setTracks] = useState<any[]>([]);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [masterVolume, setMasterVolume] = useState(70);
  const [showRhythmSequencer, setShowRhythmSequencer] = useState(false);
  const [browserState, setBrowserState] = useState<{ 
    isOpen: boolean; 
    trackId: string | null; 
    trackName: string | null;
    isDrumSample?: boolean;
    drumType?: string;
  }>({
    isOpen: false,
    trackId: null,
    trackName: null
  });
  const [drumSamples, setDrumSamples] = useState({
    kick: null as string | null,
    snare: null as string | null,
    hihat: null as string | null,
    clap: null as string | null
  });

  const startAudio = async () => {
    try {
      console.log('Initializing audio engines...');
      await audioEngine.initialize();
      console.log('AudioEngine initialized');
      
      await drumSequencer.initialize();
      console.log('DrumSequencer initialized');
      
      // Create tracks
      audioEngine.createTrack('rhythm', 'Rhythm');
      audioEngine.createTrack('bass', 'Bass');
      audioEngine.createTrack('lead', 'Lead');
      audioEngine.createTrack('vocal', 'Vocal');
      
      // Load default samples for non-rhythm tracks (skip for now - they have CORS issues)
      // try {
      //   await audioEngine.loadAudioFromURL('bass', DEFAULT_SAMPLES.bass);
      //   await audioEngine.loadAudioFromURL('lead', DEFAULT_SAMPLES.lead);
      //   await audioEngine.loadAudioFromURL('vocal', DEFAULT_SAMPLES.vocal);
      //   console.log('Default track samples loaded');
      // } catch (error) {
      //   console.error('Error loading default samples:', error);
      // }
      
      setTracks(audioEngine.getTracks());
      
      // Set up drum sequencer step callback
      drumSequencer.setStepCallback((step) => {
        setCurrentStep(step);
      });
      
      // Set drum samples as loaded
      setDrumSamples({
        kick: 'loaded',
        snare: 'loaded',
        hihat: 'loaded',
        clap: 'loaded'
      });
      
      setAudioStarted(true);
      console.log('DAW initialization complete');
      
    } catch (error) {
      console.error('Error starting audio:', error);
      console.error('Full error:', error);
    }
  };

  useEffect(() => {
    let animationRef: number;
    
    const updateTime = () => {
      if (isPlaying) {
        if (showRhythmSequencer) {
          setCurrentTime(0); // Drum sequencer doesn't track time the same way
          setDuration(0);
        } else {
          setCurrentTime(audioEngine.getCurrentTime());
          setDuration(audioEngine.getDuration());
        }
        animationRef = requestAnimationFrame(updateTime);
      }
    };

    if (isPlaying) {
      updateTime();
    }

    return () => {
      if (animationRef) {
        cancelAnimationFrame(animationRef);
      }
    };
  }, [isPlaying, showRhythmSequencer, audioEngine]);

  useEffect(() => {
    // Initialize everything on mount
    const initializeDAW = async () => {
      try {
        console.log('Auto-initializing DAW...');
        
        // Create tracks immediately for UI display (audio contexts won't be created until needed)
        audioEngine.createTrack('rhythm', 'Rhythm');
        audioEngine.createTrack('bass', 'Bass');
        audioEngine.createTrack('lead', 'Lead');
        audioEngine.createTrack('vocal', 'Vocal');
        setTracks(audioEngine.getTracks());
        
        // Set up drum sequencer step callback
        drumSequencer.setStepCallback((step) => {
          setCurrentStep(step);
        });
        
        // Set drum samples as loaded (we'll initialize audio on first play)
        setDrumSamples({
          kick: 'loaded',
          snare: 'loaded',
          hihat: 'loaded',
          clap: 'loaded'
        });
        
        console.log('DAW auto-initialization complete');
      } catch (error) {
        console.error('Error auto-initializing DAW:', error);
      }
    };
    
    initializeDAW();
    
    return () => {
      drumSequencer?.dispose?.();
    };
  }, [audioEngine, drumSequencer]);

  const handlePlay = async () => {
    try {
      // Initialize audio on first play if not already done
      if (!window.audioInitialized) {
        console.log('Initializing audio on first play...');
        await startAudio();
        window.audioInitialized = true;
      }
      
      if (showRhythmSequencer) {
        console.log('Playing rhythm sequencer...');
        if (!drumSequencer.areAllSamplesLoaded()) {
          await drumSequencer.initialize();
        }
        await drumSequencer.play();
        setIsPlaying(true);
      } else {
        console.log('Playing audio engine...');
        audioEngine.play();
        setIsPlaying(true);
      }
    } catch (error) {
      console.error('Error playing:', error);
    }
  };

  const handlePause = () => {
    if (showRhythmSequencer) {
      drumSequencer.pause();
    } else {
      audioEngine.pause();
    }
    setIsPlaying(false);
  };

  const handleStop = () => {
    if (showRhythmSequencer) {
      drumSequencer.stop();
    } else {
      audioEngine.stop();
    }
    setIsPlaying(false);
    setCurrentTime(0);
    setCurrentStep(-1);
  };

  const handleFileLoad = async (trackId: string, file: File) => {
    try {
      await audioEngine.loadAudioFile(trackId, file);
      setTracks([...audioEngine.getTracks()]);
    } catch (error) {
      console.error('Error loading file:', error);
    }
  };

  const handleVolumeChange = (trackId: string, volume: number) => {
    audioEngine.setTrackVolume(trackId, volume);
    setTracks([...audioEngine.getTracks()]);
  };

  const handleMute = (trackId: string) => {
    audioEngine.toggleMute(trackId);
    setTracks([...audioEngine.getTracks()]);
  };

  const handleSolo = (trackId: string) => {
    audioEngine.toggleSolo(trackId);
    setTracks([...audioEngine.getTracks()]);
  };

  const handleEQChange = (trackId: string, band: 'low' | 'mid' | 'high', value: number) => {
    audioEngine.setEQ(trackId, band, value);
    setTracks([...audioEngine.getTracks()]);
  };

  const handleMasterVolumeChange = (volume: number) => {
    setMasterVolume(volume);
    audioEngine.setMasterVolume(volume);
    drumSequencer.setVolume(volume);
  };

  const handleOpenRhythmSequencer = () => {
    setShowRhythmSequencer(true);
  };

  const handleCloseRhythmSequencer = () => {
    setShowRhythmSequencer(false);
  };

  const handlePatternChange = (pattern: DrumPattern) => {
    drumSequencer.updatePattern(pattern);
  };

  const handleLoadDrumSample = async (drum: string, url: string) => {
    try {
      await drumSequencer.loadSample(drum as any, url);
      setDrumSamples(prev => ({ ...prev, [drum]: url }));
    } catch (error) {
      console.error('Error loading drum sample:', error);
    }
  };

  const handleOpenSampleBrowser = (trackId: string) => {
    const track = tracks.find(t => t.id === trackId);
    if (track) {
      setBrowserState({
        isOpen: true,
        trackId: trackId,
        trackName: track.name
      });
    }
  };

  const handleOpenDrumSampleBrowser = (drumType: string) => {
    setBrowserState({
      isOpen: true,
      trackId: drumType,
      trackName: drumType.toUpperCase(),
      isDrumSample: true,
      drumType
    });
  };

  const handleTestToneSample = async (drumType: string) => {
    console.log(`🎛️ Test button clicked for ${drumType}...`);
    
    try {
      // Ensure samples are loaded before testing
      if (!drumSequencer.areAllSamplesLoaded()) {
        console.log('Samples not loaded, initializing first...');
        await drumSequencer.initialize();
      }
      
      console.log(`Calling drumSequencer.testSample for ${drumType}...`);
      await drumSequencer.testSample(drumType as any);
      console.log(`Test completed for ${drumType}`);
    } catch (error) {
      console.error(`Error in handleTestToneSample for ${drumType}:`, error);
    }
  };

  const handleSelectSample = async (trackId: string, url: string) => {
    try {
      if (browserState.isDrumSample && browserState.drumType) {
        await handleLoadDrumSample(browserState.drumType, url);
      } else {
        await audioEngine.loadAudioFromURL(trackId, url);
        setTracks([...audioEngine.getTracks()]);
      }
    } catch (error) {
      console.error('Error loading sample:', error);
    }
  };

  const handleCloseSampleBrowser = () => {
    setBrowserState({
      isOpen: false,
      trackId: null,
      trackName: null
    });
  };


  if (showRhythmSequencer) {
    return (
      <div className="daw-container">
        <header className="daw-header">
          <div className="header-left">
            <button className="back-btn" onClick={handleCloseRhythmSequencer}>
              ← Back to Mixer
            </button>
            <h1>🥁 Rhythm Sequencer</h1>
          </div>
          <div className="master-volume">
            <label>Master</label>
            <input
              type="range"
              min="0"
              max="100"
              value={masterVolume}
              onChange={(e) => handleMasterVolumeChange(Number(e.target.value))}
            />
            <span>{masterVolume}%</span>
          </div>
        </header>

        <TransportControls
          isPlaying={isPlaying}
          isLooping={true}
          currentTime={currentTime}
          duration={duration}
          onPlay={handlePlay}
          onPause={handlePause}
          onStop={handleStop}
          onToggleLoop={() => {}}
        />

        <DrumSequencer
          isPlaying={isPlaying}
          currentStep={currentStep}
          onPatternChange={handlePatternChange}
          onLoadSample={handleOpenDrumSampleBrowser}
          onTestToneSample={handleTestToneSample}
          drumSamples={drumSamples}
        />

        {browserState.isOpen && browserState.trackId && browserState.trackName && (
          <SampleBrowser
            trackId={browserState.trackId}
            trackName={browserState.trackName}
            onSelectSample={handleSelectSample}
            onClose={handleCloseSampleBrowser}
          />
        )}
      </div>
    );
  }

  return (
    <div className="daw-container">
      <header className="daw-header">
        <h1>🎹 User-Friendly DAW</h1>
        <div className="master-volume">
          <label>Master</label>
          <input
            type="range"
            min="0"
            max="100"
            value={masterVolume}
            onChange={(e) => handleMasterVolumeChange(Number(e.target.value))}
          />
          <span>{masterVolume}%</span>
        </div>
      </header>

      <TransportControls
        isPlaying={isPlaying}
        isLooping={true}
        currentTime={currentTime}
        duration={duration}
        onPlay={handlePlay}
        onPause={handlePause}
        onStop={handleStop}
        onToggleLoop={() => {}}
      />

      <div className="mixer-section">
        <h2>Mixer</h2>
        <div className="tracks-container">
          {tracks.map((track) => (
            <div key={track.id} className="track-wrapper">
              <TrackChannel
                track={track}
                onFileLoad={(file) => handleFileLoad(track.id, file)}
                onVolumeChange={(volume) => handleVolumeChange(track.id, volume)}
                onMute={() => handleMute(track.id)}
                onSolo={() => handleSolo(track.id)}
                onEQChange={(band, value) => handleEQChange(track.id, band, value)}
                onBrowseSamples={() => handleOpenSampleBrowser(track.id)}
              />
              {track.id === 'rhythm' && (
                <button 
                  className="sequencer-btn"
                  onClick={handleOpenRhythmSequencer}
                >
                  Open Sequencer
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {browserState.isOpen && browserState.trackId && browserState.trackName && (
        <SampleBrowser
          trackId={browserState.trackId}
          trackName={browserState.trackName}
          onSelectSample={handleSelectSample}
          onClose={handleCloseSampleBrowser}
        />
      )}
    </div>
  );
};

export default DAW;