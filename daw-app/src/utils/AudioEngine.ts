import * as Tone from 'tone';

export interface Track {
  id: string;
  name: string;
  player: Tone.Player | null;
  channel: Tone.Channel;
  eq: Tone.EQ3;
  isMuted: boolean;
  isSolo: boolean;
  volume: number;
  lowGain: number;
  midGain: number;
  highGain: number;
  isLoaded: boolean;
  duration: number;
  currentTime: number;
}

export class AudioEngine {
  private tracks: Map<string, Track> = new Map();
  private trackUrls: Map<string, string> = new Map(); // Store URLs for recreation
  private isPlaying: boolean = false;
  private isLooping: boolean = true;
  private soloTracks: Set<string> = new Set();
  private masterGain: Tone.Gain | null = null;
  private transport: typeof Tone.Transport | null = null;
  private animationId: number | null = null;

  constructor() {
    // Don't access Tone.Transport until needed
  }

  private ensureAudioInitialized(): void {
    if (!this.masterGain) {
      this.masterGain = new Tone.Gain(0.7).toDestination();
      this.transport = Tone.Transport;
      this.transport.loop = false;
      console.log('AudioEngine masterGain and transport initialized');
    }
  }

  async initialize(): Promise<void> {
    this.ensureAudioInitialized();
    if (Tone.context.state !== 'running') {
      await Tone.start();
    }
    console.log('Audio engine initialized');
  }

  createTrack(id: string, name: string): Track {
    this.ensureAudioInitialized();
    
    const eq = new Tone.EQ3({
      low: 0,
      mid: 0,
      high: 0,
      lowFrequency: 400,
      highFrequency: 2500
    });

    const channel = new Tone.Channel({
      volume: 0,
      pan: 0,
      mute: false,
      solo: false
    });

    eq.connect(channel);
    channel.connect(this.masterGain!);

    const track: Track = {
      id,
      name,
      player: null,
      channel,
      eq,
      isMuted: false,
      isSolo: false,
      volume: 75,
      lowGain: 0,
      midGain: 0,
      highGain: 0,
      isLoaded: false,
      duration: 0,
      currentTime: 0
    };

    this.tracks.set(id, track);
    return track;
  }

  async loadAudioFile(trackId: string, file: File): Promise<void> {
    const track = this.tracks.get(trackId);
    if (!track) throw new Error('Track not found');

    const url = URL.createObjectURL(file);
    this.trackUrls.set(trackId, url); // Store URL for recreation
    
    if (track.player) {
      track.player.dispose();
    }

    try {
      track.player = new Tone.Player({
        url,
        loop: this.isLooping,
        onload: () => {
          if (track.player) {
            track.player.connect(track.eq);
            track.isLoaded = true;
            track.duration = track.player.buffer.duration;
          }
        }
      });
    } catch (error) {
      console.error('Error loading audio file:', error);
      throw error;
    }
  }

  async loadAudioFromURL(trackId: string, url: string): Promise<void> {
    const track = this.tracks.get(trackId);
    if (!track) throw new Error('Track not found');
    
    this.trackUrls.set(trackId, url); // Store URL for recreation
    
    if (track.player) {
      track.player.dispose();
    }

    try {
      track.player = new Tone.Player({
        url,
        loop: this.isLooping,
        onload: () => {
          if (track.player) {
            track.player.connect(track.eq);
            track.isLoaded = true;
            track.duration = track.player.buffer.duration;
          }
        }
      });
    } catch (error) {
      console.error('Error loading audio from URL:', error);
      throw error;
    }
  }

  play(): void {
    if (this.isPlaying) return; // Already playing
    
    // Check if we have any loaded tracks
    const loadedTracks = Array.from(this.tracks.values()).filter(track => 
      track.player && track.isLoaded
    );
    
    if (loadedTracks.length === 0) {
      console.log('No tracks loaded, nothing to play');
      return;
    }
    
    console.log(`Starting playback for ${loadedTracks.length} loaded tracks`);
    
    this.ensureAudioInitialized();
    
    // Simple direct start without Transport to avoid complexity
    loadedTracks.forEach(track => {
      if (track.player && track.player.state !== 'started') {
        try {
          console.log(`Starting track: ${track.id}`);
          track.player.start();
        } catch (error) {
          console.error(`Error starting track ${track.id}:`, error);
        }
      }
    });
    
    this.isPlaying = true;
    this.startTimeUpdate();
  }

  pause(): void {
    if (!this.isPlaying) return; // Already paused
    
    console.log('Pausing playback');
    
    this.tracks.forEach(track => {
      if (track.player && track.isLoaded && track.player.state === 'started') {
        try {
          console.log(`Stopping track: ${track.id}`);
          track.player.stop();
        } catch (error) {
          console.error(`Error stopping track ${track.id}:`, error);
        }
      }
    });
    
    this.isPlaying = false;
    this.stopTimeUpdate();
  }

  stop(): void {
    console.log('Stopping playback');
    
    this.tracks.forEach(track => {
      if (track.player && track.isLoaded) {
        try {
          console.log(`Stopping track: ${track.id}`);
          track.player.stop();
        } catch (error) {
          console.error(`Error stopping track ${track.id}:`, error);
        }
      }
      track.currentTime = 0;
    });
    
    this.isPlaying = false;
    this.stopTimeUpdate();
  }

  setTrackVolume(trackId: string, volume: number): void {
    const track = this.tracks.get(trackId);
    if (!track) return;

    track.volume = volume;
    const dbValue = Tone.gainToDb(volume / 100);
    track.channel.volume.rampTo(dbValue, 0.01);
  }

  toggleMute(trackId: string): void {
    const track = this.tracks.get(trackId);
    if (!track) return;

    track.isMuted = !track.isMuted;
    track.channel.mute = track.isMuted;
  }

  toggleSolo(trackId: string): void {
    const track = this.tracks.get(trackId);
    if (!track) return;

    track.isSolo = !track.isSolo;

    if (track.isSolo) {
      this.soloTracks.add(trackId);
    } else {
      this.soloTracks.delete(trackId);
    }

    this.updateSoloStates();
  }

  private updateSoloStates(): void {
    if (this.soloTracks.size === 0) {
      this.tracks.forEach(track => {
        track.channel.solo = false;
      });
    } else {
      this.tracks.forEach((track, id) => {
        track.channel.solo = this.soloTracks.has(id);
      });
    }
  }

  setEQ(trackId: string, band: 'low' | 'mid' | 'high', gain: number): void {
    const track = this.tracks.get(trackId);
    if (!track) return;

    const dbValue = gain;
    
    switch (band) {
      case 'low':
        track.lowGain = gain;
        track.eq.low.value = dbValue;
        break;
      case 'mid':
        track.midGain = gain;
        track.eq.mid.value = dbValue;
        break;
      case 'high':
        track.highGain = gain;
        track.eq.high.value = dbValue;
        break;
    }
  }

  private startTimeUpdate(): void {
    const updateTime = () => {
      if (this.isPlaying) {
        this.tracks.forEach(track => {
          if (track.player && track.isLoaded) {
            const state = track.player.state;
            if (state === 'started') {
              track.currentTime = Tone.now() - track.player.toSeconds(0);
            }
          }
        });
        this.animationId = requestAnimationFrame(updateTime);
      }
    };
    updateTime();
  }

  private stopTimeUpdate(): void {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  getTracks(): Track[] {
    return Array.from(this.tracks.values());
  }

  getTrack(id: string): Track | undefined {
    return this.tracks.get(id);
  }

  setMasterVolume(volume: number): void {
    this.ensureAudioInitialized();
    const dbValue = Tone.gainToDb(volume / 100);
    this.masterGain!.gain.rampTo(dbValue, 0.01);
  }

  getPlaybackState(): boolean {
    return this.isPlaying;
  }

  getCurrentTime(): number {
    const tracks = this.getTracks();
    if (tracks.length === 0) return 0;
    
    return Math.max(...tracks.map(t => t.currentTime));
  }

  getDuration(): number {
    const tracks = this.getTracks();
    if (tracks.length === 0) return 0;
    
    return Math.max(...tracks.map(t => t.duration));
  }

  setLooping(loop: boolean): void {
    this.isLooping = loop;
    this.tracks.forEach(track => {
      if (track.player) {
        track.player.loop = loop;
      }
    });
  }

  getLooping(): boolean {
    return this.isLooping;
  }
}