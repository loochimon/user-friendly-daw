# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a user-friendly Digital Audio Workstation (DAW) project with two main components:

1. **Simple Synthesizer** (index.html, operator.js): A dual-oscillator synthesizer for house/techno sound design
2. **React DAW Application** (daw-app/): A multi-track mixer with audio playback, EQ, and mixing capabilities

## Architecture

### Simple Synthesizer
- **index.html**: Web interface with controls for two oscillators, filter parameters, and presets
- **operator.js**: Core synthesizer logic using Tone.js

### React DAW Application (daw-app/)
- **src/utils/AudioEngine.ts**: Core audio engine using Tone.js for multi-track playback and processing
- **src/components/DAW.tsx**: Main DAW interface component
- **src/components/TrackChannel.tsx**: Individual track mixer channel with volume, mute/solo, and 3-band EQ
- **src/components/TransportControls.tsx**: Play/pause/stop controls with time display

### Key Features
- 4-track mixer (Kick, Bass, Lead, Vocal)
- Per-track volume, mute, and solo controls
- 3-band EQ (Low, Mid, High) per track
- Audio file loading and playback
- Real-time timing display
- Master volume control

## Development Commands

### React DAW Application
```bash
cd daw-app
npm start     # Start development server on localhost:3000
npm run build # Build for production
npm test      # Run tests
```

### Simple Synthesizer
- Open `index.html` directly in a web browser
- No build process required

## Key Implementation Details

- Uses Tone.js for audio processing and synthesis
- React with TypeScript for the DAW application
- Real-time audio parameter updates with smooth ramping
- Audio context initialization on user interaction
- Supports standard audio file formats (mp3, wav, ogg, etc.)