import React, { useState, useEffect } from 'react';
import { DrumSounds } from '../utils/DrumSounds';
import '../styles/DrumSequencer.css';

interface DrumPattern {
  kick: boolean[];
  snare: boolean[];
  hihat: boolean[];
  clap: boolean[];
}

interface DrumSequencerProps {
  isPlaying: boolean;
  currentStep: number;
  onPatternChange: (pattern: DrumPattern) => void;
  onLoadSample: (drum: string) => void;
  onTestToneSample: (drum: string) => void;
  drumSamples: {
    kick: string | null;
    snare: string | null;
    hihat: string | null;
    clap: string | null;
  };
}

const DrumSequencer: React.FC<DrumSequencerProps> = ({
  isPlaying,
  currentStep,
  onPatternChange,
  onLoadSample,
  onTestToneSample,
  drumSamples
}) => {
  const [pattern, setPattern] = useState<DrumPattern>({
    kick: new Array(16).fill(false),
    snare: new Array(16).fill(false),
    hihat: new Array(16).fill(false),
    clap: new Array(16).fill(false)
  });


  const [drumSounds] = useState(() => new DrumSounds());
  const drums = ['kick', 'snare', 'hihat', 'clap'] as const;
  const steps = 16;

  useEffect(() => {
    // Initialize with a basic house pattern
    const housePattern: DrumPattern = {
      kick: [true, false, false, false, true, false, false, false, true, false, false, false, true, false, false, false],
      snare: [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false],
      hihat: [false, false, true, false, false, false, true, false, false, false, true, false, false, false, true, false],
      clap: [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false]
    };
    setPattern(housePattern);
    onPatternChange(housePattern);
  }, [onPatternChange]);

  const toggleStep = (drum: keyof DrumPattern, step: number) => {
    const newPattern = { ...pattern };
    newPattern[drum][step] = !newPattern[drum][step];
    setPattern(newPattern);
    onPatternChange(newPattern);
  };

  const clearPattern = (drum: keyof DrumPattern) => {
    const newPattern = { ...pattern };
    newPattern[drum] = new Array(16).fill(false);
    setPattern(newPattern);
    onPatternChange(newPattern);
  };

  const clearAll = () => {
    const emptyPattern: DrumPattern = {
      kick: new Array(16).fill(false),
      snare: new Array(16).fill(false),
      hihat: new Array(16).fill(false),
      clap: new Array(16).fill(false)
    };
    setPattern(emptyPattern);
    onPatternChange(emptyPattern);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDrop = (e: React.DragEvent, drum: string) => {
    e.preventDefault();
    const sampleUrl = e.dataTransfer.getData('sampleUrl');
    if (sampleUrl) {
      onLoadSample(drum);
    }
  };

  const openSampleBrowser = (drum: string) => {
    onLoadSample(drum);
  };

  const testSample = async (drum: string) => {
    console.log(`Testing ${drum} sample...`);
    try {
      await drumSounds.playSound(drum as 'kick' | 'snare' | 'hihat' | 'clap');
      console.log(`${drum} test played successfully`);
    } catch (error) {
      console.error(`Error playing ${drum} test:`, error);
    }
  };

  return (
    <div className="drum-sequencer">
      <div className="sequencer-header">
        <h2>Rhythm Pattern</h2>
        <button className="clear-all-btn" onClick={clearAll}>Clear All</button>
      </div>

      <div className="sequencer-grid">
        <div className="step-numbers">
          <div className="drum-label-spacer"></div>
          {Array.from({ length: steps }, (_, i) => (
            <div key={i} className={`step-number ${currentStep === i ? 'active' : ''}`}>
              {i + 1}
            </div>
          ))}
        </div>

        {drums.map(drum => (
          <div key={drum} className="drum-row">
            <div 
              className="drum-label"
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, drum)}
            >
              <span className="drum-name">{drum.toUpperCase()}</span>
              <div className="drum-controls">
                <button 
                  className="sample-btn"
                  onClick={() => openSampleBrowser(drum)}
                  title="Load Sample"
                >
                  {drumSamples[drum] ? '🎵' : '📁'}
                </button>
                <button 
                  className="test-btn"
                  onClick={() => testSample(drum)}
                  title="Test Sample (Web Audio)"
                >
                  🔊
                </button>
                <button 
                  className="tone-test-btn"
                  onClick={() => onTestToneSample(drum)}
                  title="Test Sample (Tone.js)"
                >
                  🎛️
                </button>
                <button 
                  className="clear-btn"
                  onClick={() => clearPattern(drum as keyof DrumPattern)}
                  title="Clear Pattern"
                >
                  ✕
                </button>
              </div>
            </div>
            <div className="step-buttons">
              {pattern[drum as keyof DrumPattern].map((active, step) => (
                <button
                  key={step}
                  className={`step-btn ${active ? 'active' : ''} ${
                    isPlaying && currentStep === step ? 'playing' : ''
                  } ${drum}-step`}
                  onClick={() => toggleStep(drum as keyof DrumPattern, step)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="pattern-presets">
        <h3>Pattern Presets</h3>
        <div className="preset-buttons">
          <button onClick={() => {
            const fourOnFloor: DrumPattern = {
              kick: [true, false, false, false, true, false, false, false, true, false, false, false, true, false, false, false],
              snare: [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false],
              hihat: [false, false, true, false, false, false, true, false, false, false, true, false, false, false, true, false],
              clap: [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false]
            };
            setPattern(fourOnFloor);
            onPatternChange(fourOnFloor);
          }}>Four on Floor</button>
          
          <button onClick={() => {
            const techHouse: DrumPattern = {
              kick: [true, false, false, true, false, false, true, false, true, false, false, true, false, false, true, false],
              snare: [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false],
              hihat: [true, true, false, true, true, true, false, true, true, true, false, true, true, true, false, true],
              clap: [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false]
            };
            setPattern(techHouse);
            onPatternChange(techHouse);
          }}>Tech House</button>
          
          <button onClick={() => {
            const minimal: DrumPattern = {
              kick: [true, false, false, false, false, false, true, false, true, false, false, false, false, false, false, false],
              snare: [false, false, false, false, false, false, false, false, true, false, false, false, false, false, false, false],
              hihat: [false, false, true, false, false, false, false, false, false, false, true, false, false, false, false, false],
              clap: [false, false, false, false, false, false, false, false, false, false, false, false, true, false, false, false]
            };
            setPattern(minimal);
            onPatternChange(minimal);
          }}>Minimal</button>
        </div>
      </div>
    </div>
  );
};

export default DrumSequencer;