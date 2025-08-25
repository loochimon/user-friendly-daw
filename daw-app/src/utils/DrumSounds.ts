export class DrumSounds {
  private audioContext: AudioContext | null = null;

  constructor() {
    // Don't create AudioContext until needed
  }

  private createAudioContext(): AudioContext {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      console.log('DrumSounds AudioContext created');
    }
    return this.audioContext;
  }

  async ensureAudioContextRunning(): Promise<void> {
    const context = this.createAudioContext();
    if (context.state === 'suspended') {
      console.log('Resuming AudioContext for DrumSounds...');
      await context.resume();
      console.log(`DrumSounds AudioContext state: ${context.state}`);
    }
  }

  private createKick(): AudioBuffer {
    const context = this.createAudioContext();
    const length = context.sampleRate * 0.6; // 0.6 seconds
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < length; i++) {
      const t = i / context.sampleRate;
      const freq = 60 * Math.exp(-t * 4); // Frequency sweep from 60Hz down
      const amp = Math.exp(-t * 3); // Amplitude decay
      const phase = 2 * Math.PI * freq * t;
      
      // Add some punch with a click at the beginning
      const click = t < 0.005 ? Math.exp(-t * 200) * 0.5 : 0;
      const tone = Math.sin(phase) * amp;
      
      data[i] = (tone + click) * 0.7;
    }
    return buffer;
  }

  private createSnare(): AudioBuffer {
    const context = this.createAudioContext();
    const length = context.sampleRate * 0.15; // 0.15 seconds
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < length; i++) {
      const t = i / context.sampleRate;
      
      // High-frequency noise for snare body
      const noise = (Math.random() * 2 - 1) * 0.6;
      
      // Resonant tone around 200Hz
      const tone = Math.sin(2 * Math.PI * 200 * t) * 0.4;
      
      // Sharp attack, quick decay
      const amp = Math.exp(-t * 25);
      
      // Mix noise and tone
      data[i] = (noise * 0.7 + tone * 0.3) * amp * 0.8;
    }
    return buffer;
  }

  private createHihat(): AudioBuffer {
    const context = this.createAudioContext();
    const length = context.sampleRate * 0.08; // 0.08 seconds
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < length; i++) {
      const t = i / context.sampleRate;
      
      // High-frequency noise for metallic sound
      let noise = (Math.random() * 2 - 1);
      
      // High-pass filter effect (emphasize high frequencies)
      if (i > 0) {
        noise = noise - data[Math.max(0, i-1)] * 0.95;
      }
      
      // Very sharp decay for crisp hihat
      const amp = Math.exp(-t * 80);
      
      data[i] = noise * amp * 0.6;
    }
    return buffer;
  }

  private createClap(): AudioBuffer {
    const context = this.createAudioContext();
    const length = context.sampleRate * 0.2; // 0.2 seconds
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < length; i++) {
      const t = i / context.sampleRate;
      let sample = 0;
      
      // Multiple bursts with varying intensities to simulate hand clap
      const bursts = [
        { delay: 0, intensity: 1.0 },
        { delay: 0.005, intensity: 0.8 },
        { delay: 0.012, intensity: 0.6 },
        { delay: 0.020, intensity: 0.4 },
        { delay: 0.030, intensity: 0.3 }
      ];
      
      bursts.forEach(burst => {
        const burstTime = t - burst.delay;
        if (burstTime >= 0 && burstTime < 0.1) {
          const noise = (Math.random() * 2 - 1) * burst.intensity;
          const amp = Math.exp(-burstTime * 40);
          sample += noise * amp;
        }
      });
      
      data[i] = sample * 0.5;
    }
    return buffer;
  }

  async playSound(type: 'kick' | 'snare' | 'hihat' | 'clap'): Promise<void> {
    await this.ensureAudioContextRunning();
    
    let buffer: AudioBuffer;
    
    switch (type) {
      case 'kick':
        buffer = this.createKick();
        break;
      case 'snare':
        buffer = this.createSnare();
        break;
      case 'hihat':
        buffer = this.createHihat();
        break;
      case 'clap':
        buffer = this.createClap();
        break;
    }

    const context = this.createAudioContext();
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(context.destination);
    source.start();
  }

  createBufferUrl(type: 'kick' | 'snare' | 'hihat' | 'clap'): string {
    let buffer: AudioBuffer;
    
    switch (type) {
      case 'kick':
        buffer = this.createKick();
        break;
      case 'snare':
        buffer = this.createSnare();
        break;
      case 'hihat':
        buffer = this.createHihat();
        break;
      case 'clap':
        buffer = this.createClap();
        break;
    }

    // Convert AudioBuffer to blob URL for use with Tone.js
    const length = buffer.length;
    const numberOfChannels = buffer.numberOfChannels;
    const sampleRate = buffer.sampleRate;
    
    // Create WAV file
    const arrayBuffer = new ArrayBuffer(44 + length * 2);
    const view = new DataView(arrayBuffer);
    
    // WAV header
    const writeString = (offset: number, string: string) => {
      for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
      }
    };
    
    writeString(0, 'RIFF');
    view.setUint32(4, 36 + length * 2, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numberOfChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(36, 'data');
    view.setUint32(40, length * 2, true);
    
    // PCM data
    const channelData = buffer.getChannelData(0);
    let offset = 44;
    for (let i = 0; i < length; i++) {
      const sample = Math.max(-1, Math.min(1, channelData[i]));
      view.setInt16(offset, sample * 0x7FFF, true);
      offset += 2;
    }
    
    const blob = new Blob([arrayBuffer], { type: 'audio/wav' });
    return URL.createObjectURL(blob);
  }
}