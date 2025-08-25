import * as Tone from 'tone';

export interface DrumPattern {
  kick: boolean[];
  snare: boolean[];
  hihat: boolean[];
  clap: boolean[];
}

export interface DrumSamples {
  kick: any;
  snare: any;
  hihat: any;
  clap: any;
}

export class DrumSequencerEngine {
  private samples: DrumSamples;
  private pattern: DrumPattern;
  private sequence: Tone.Sequence | null = null;
  private currentStep: number = 0;
  private bpm: number = 120;
  private isPlaying: boolean = false;
  private stepCallback: ((step: number) => void) | null = null;
  private masterGain: Tone.Gain;
  private lastPlayTime: number = 0;

  constructor() {
    this.samples = {
      kick: null,
      snare: null,
      hihat: null,
      clap: null
    };

    // Set a simple test pattern so we can hear if it's working
    this.pattern = {
      kick: [true, false, false, false, true, false, false, false, true, false, false, false, true, false, false, false],
      snare: [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false],
      hihat: [false, false, true, false, false, false, true, false, false, false, true, false, false, false, true, false],
      clap: [false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, true]
    };

    this.masterGain = new Tone.Gain(5.0); // Much higher volume
    this.masterGain.toDestination();
    console.log('🔊 Master gain set to 5.0 and connected to destination');
    
    Tone.Transport.bpm.value = this.bpm;
    console.log('DrumSequencer constructor: initialized');
  }

  async initialize(): Promise<void> {
    try {
      console.log('🎵 Initializing drum sequencer with synthesizers...');
      
      // Create actual synthesizer sounds - connect directly to destination for now
      this.samples.kick = new Tone.MembraneSynth({
        pitchDecay: 0.05,
        octaves: 10,
        oscillator: { type: 'sine' },
        envelope: { attack: 0.001, decay: 0.4, sustain: 0.1, release: 1.4 }
      }).toDestination(); // Connect directly to destination instead of through masterGain

      this.samples.snare = new Tone.NoiseSynth({
        noise: { type: 'white' },
        envelope: { attack: 0.005, decay: 0.2, sustain: 0.1, release: 0.1 }
      }).toDestination();

      this.samples.hihat = new Tone.NoiseSynth({
        noise: { type: 'white' },
        envelope: { attack: 0.005, decay: 0.1, sustain: 0, release: 0.05 }
      }).toDestination();

      this.samples.clap = new Tone.NoiseSynth({
        noise: { type: 'pink' },
        envelope: { attack: 0.01, decay: 0.3, sustain: 0.1, release: 0.2 }
      }).toDestination();

      console.log('✅ All drum synthesizers created successfully');
      
    } catch (error) {
      console.error('❌ Error initializing drum sequencer:', error);
      throw error;
    }
  }

  areAllSamplesLoaded(): boolean {
    return this.samples.kick !== null && 
           this.samples.snare !== null && 
           this.samples.hihat !== null && 
           this.samples.clap !== null;
  }

  async testSample(drumType: keyof DrumSamples): Promise<void> {
    try {
      // First test with a simple oscillator to make sure Tone.js works at all
      console.log('🔊 Testing with simple oscillator first...');
      
      // Ensure Tone is started
      if (Tone.context.state !== 'running') {
        console.log('Starting Tone context...');
        await Tone.start();
        console.log(`Tone context state: ${Tone.context.state}`);
      }

      // Test with simple oscillator
      const testOsc = new Tone.Oscillator(440, 'sine').toDestination();
      testOsc.start();
      testOsc.stop('+0.5');
      console.log('🎵 Simple oscillator test triggered - should hear 440Hz tone for 0.5 seconds');

      // Now test the actual drum sample
      if (!this.areAllSamplesLoaded()) {
        console.log('Samples not loaded, initializing first...');
        await this.initialize();
      }

      const sample = this.samples[drumType];
      if (!sample) {
        console.error(`Sample for ${drumType} not found`);
        return;
      }

      console.log(`Testing ${drumType} sample...`);
      
      if (sample instanceof Tone.MembraneSynth) {
        sample.triggerAttackRelease('C2', '8n');
      } else if (sample instanceof Tone.NoiseSynth) {
        sample.triggerAttackRelease('8n');
      }

      console.log(`${drumType} test completed`);
    } catch (error) {
      console.error(`Error testing ${drumType}:`, error);
    }
  }

  private triggerDrumHit(drumType: keyof DrumSamples, time: number): void {
    try {
      const sample = this.samples[drumType];
      if (!sample) {
        console.warn(`No sample found for ${drumType}`);
        return;
      }

      console.log(`🥁 Triggering ${drumType} at time ${time}`);

      if (sample instanceof Tone.MembraneSynth) {
        sample.triggerAttackRelease('C2', '16n', time);
        console.log(`✅ Triggered MembraneSynth for ${drumType}`);
      } else if (sample instanceof Tone.NoiseSynth) {
        sample.triggerAttackRelease('16n', time);
        console.log(`✅ Triggered NoiseSynth for ${drumType}`);
      }
    } catch (error) {
      console.error(`Error triggering ${drumType}:`, error);
    }
  }

  setPattern(drumType: keyof DrumPattern, pattern: boolean[]): void {
    this.pattern[drumType] = [...pattern];
    console.log(`Pattern updated for ${drumType}:`, this.pattern[drumType]);
  }

  updatePattern(pattern: DrumPattern): void {
    // Don't overwrite our test pattern with empty arrays
    console.log('updatePattern called with:', pattern);
    
    // Only update if the new pattern has some true values
    const hasActiveSteps = Object.values(pattern).some(drumPattern => 
      drumPattern.some((step: boolean) => step === true)
    );
    
    if (hasActiveSteps) {
      this.pattern = { ...pattern };
      console.log('Pattern updated with active steps:', this.pattern);
    } else {
      console.log('Ignoring empty pattern update - keeping test pattern');
    }
  }

  async loadSample(drumType: keyof DrumSamples, url: string): Promise<void> {
    // For this synthesizer-based implementation, we don't load external samples
    // Instead, we ensure the synthesizers are initialized
    console.log(`Load sample called for ${drumType} with URL ${url}, but using synthesizers instead`);
    if (!this.areAllSamplesLoaded()) {
      await this.initialize();
    }
  }

  getPattern(): DrumPattern {
    return { ...this.pattern };
  }

  async play(): Promise<void> {
    if (this.isPlaying) {
      console.log('Already playing, ignoring play request');
      return;
    }

    const now = Date.now();
    if (this.lastPlayTime > 0 && now - this.lastPlayTime < 200) {
      console.log('Play button debounced - preventing rapid restart');
      return;
    }

    try {
      // Stop any existing sequence
      if (this.sequence) {
        this.sequence.stop();
        this.sequence.dispose();
        this.sequence = null;
      }

      // Ensure Tone.js is started
      if (Tone.context.state !== 'running') {
        await Tone.start();
      }

      if (!this.areAllSamplesLoaded()) {
        await this.initialize();
      }

      console.log('Creating new sequence...');
      
      this.sequence = new Tone.Sequence(
        (time, step) => {
          console.log(`Step ${step} at time ${time}`);
          this.currentStep = step;
          
          if (this.stepCallback) {
            this.stepCallback(step);
          }

          // Check each drum type for this step
          if (this.pattern.kick[step]) {
            this.triggerDrumHit('kick', time);
          }
          if (this.pattern.snare[step]) {
            this.triggerDrumHit('snare', time);
          }
          if (this.pattern.hihat[step]) {
            this.triggerDrumHit('hihat', time);
          }
          if (this.pattern.clap[step]) {
            this.triggerDrumHit('clap', time);
          }
        },
        Array.from({ length: 16 }, (_, i) => i), // [0, 1, 2, ..., 15]
        '16n'
      );

      this.sequence.start(0);
      Tone.Transport.start();
      
      this.isPlaying = true;
      this.lastPlayTime = now;
      
      console.log('✅ Sequencer started successfully');

    } catch (error) {
      console.error('Error starting drum sequencer:', error);
      this.isPlaying = false;
    }
  }

  stop(): void {
    console.log('Stopping sequencer...');
    try {
      this.isPlaying = false;
      
      if (this.sequence) {
        this.sequence.stop();
        this.sequence.dispose();
        this.sequence = null;
      }
      
      Tone.Transport.stop();
      
      this.currentStep = 0;
      
      if (this.stepCallback) {
        this.stepCallback(-1);
      }
      
      console.log('✅ Sequencer stopped successfully');
    } catch (error) {
      console.error('Error stopping drum sequencer:', error);
    }
  }

  pause(): void {
    try {
      Tone.Transport.pause();
      this.isPlaying = false;
    } catch (error) {
      console.error('Error pausing drum sequencer:', error);
    }
  }

  setBPM(bpm: number): void {
    if (bpm > 0 && bpm <= 300) {
      this.bpm = bpm;
      Tone.Transport.bpm.value = bpm;
    }
  }

  setVolume(volume: number): void {
    const clampedVolume = Math.max(0, Math.min(100, volume));
    const dbValue = Tone.gainToDb(clampedVolume / 100);
    this.masterGain.gain.rampTo(dbValue, 0.01);
  }

  setStepCallback(callback: (step: number) => void): void {
    this.stepCallback = callback;
  }

  getCurrentStep(): number {
    return this.currentStep;
  }

  dispose(): void {
    try {
      this.stop();
      
      if (this.samples.kick) this.samples.kick.dispose();
      if (this.samples.snare) this.samples.snare.dispose();
      if (this.samples.hihat) this.samples.hihat.dispose();
      if (this.samples.clap) this.samples.clap.dispose();
      
      this.masterGain.dispose();
      
      console.log('✅ DrumSequencer disposed successfully');
    } catch (error) {
      console.error('Error disposing drum sequencer:', error);
    }
  }
}