// Simple Operator - Dual Oscillator Synthesizer
// For House/Techno Sound Design

let isPlaying = false;
let oscA = null;
let oscB = null;
let gainA = null;
let gainB = null;
let filter = null;
let masterGain = null;

// Initialize Tone.js components
async function initAudio() {
    await Tone.start();
    
    // Create oscillators
    oscA = new Tone.Oscillator(220, "sine").start();
    oscB = new Tone.Oscillator(220, "triangle").start();
    
    // Create gain nodes for mixing
    gainA = new Tone.Gain(0.5);
    gainB = new Tone.Gain(0.5);
    
    // Create filter
    filter = new Tone.Filter(1200, "lowpass");
    filter.Q.value = 1;
    
    // Master gain
    masterGain = new Tone.Gain(0.3);
    
    // Connect audio graph
    oscA.connect(gainA);
    oscB.connect(gainB);
    gainA.connect(filter);
    gainB.connect(filter);
    filter.connect(masterGain);
    masterGain.toDestination();
    
    // Initially mute
    masterGain.gain.value = 0;
}

// Play/Stop button
document.getElementById('playBtn').addEventListener('click', async function() {
    if (!oscA) {
        await initAudio();
        this.textContent = '⏸️ Stop';
        this.classList.add('playing');
        masterGain.gain.rampTo(document.getElementById('masterVol').value / 100, 0.1);
        isPlaying = true;
    } else if (isPlaying) {
        this.textContent = '▶️ Play';
        this.classList.remove('playing');
        masterGain.gain.rampTo(0, 0.05);
        // Stop oscillators to prevent artifacts
        oscA.stop();
        oscB.stop();
        // Reset for next play
        oscA = null;
        oscB = null;
        gainA = null;
        gainB = null;
        filter = null;
        masterGain = null;
        isPlaying = false;
    } else {
        await initAudio();
        this.textContent = '⏸️ Stop';
        this.classList.add('playing');
        masterGain.gain.rampTo(document.getElementById('masterVol').value / 100, 0.1);
        isPlaying = true;
    }
});

// Waveform selection
document.querySelectorAll('.waveform-buttons').forEach(buttonGroup => {
    buttonGroup.addEventListener('click', function(e) {
        if (e.target.classList.contains('wave-btn')) {
            // Update UI
            buttonGroup.querySelectorAll('.wave-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            e.target.classList.add('active');
            
            // Update oscillator
            const osc = this.dataset.osc === 'A' ? oscA : oscB;
            const waveform = e.target.dataset.wave;
            if (osc) {
                osc.type = waveform;
            }
        }
    });
});

// Volume controls
document.getElementById('volA').addEventListener('input', function() {
    const value = this.value / 100;
    if (gainA) gainA.gain.rampTo(value, 0.01);
    document.getElementById('volADisplay').textContent = this.value + '%';
});

document.getElementById('volB').addEventListener('input', function() {
    const value = this.value / 100;
    if (gainB) gainB.gain.rampTo(value, 0.01);
    document.getElementById('volBDisplay').textContent = this.value + '%';
});

// Octave control for Osc A
document.getElementById('octaveA').addEventListener('input', function() {
    const octave = parseInt(this.value);
    if (oscA) {
        const baseFreq = 220;
        oscA.frequency.value = baseFreq * Math.pow(2, octave);
    }
    document.getElementById('octaveADisplay').textContent = octave > 0 ? '+' + octave : octave;
});

// Detune control for Osc B
document.getElementById('detuneB').addEventListener('input', function() {
    const detune = parseInt(this.value);
    if (oscB) oscB.detune.value = detune;
    document.getElementById('detuneBDisplay').textContent = detune + ' cents';
});

// Filter controls
document.getElementById('filterFreq').addEventListener('input', function() {
    const freq = parseInt(this.value);
    if (filter) filter.frequency.rampTo(freq, 0.01);
    document.getElementById('filterDisplay').textContent = freq + ' Hz';
});

document.getElementById('filterRes').addEventListener('input', function() {
    const res = parseInt(this.value);
    if (filter) filter.Q.value = res;
    document.getElementById('resDisplay').textContent = res;
});

// Master volume
document.getElementById('masterVol').addEventListener('input', function() {
    const value = this.value / 100;
    if (masterGain && isPlaying) masterGain.gain.rampTo(value, 0.01);
    document.getElementById('masterDisplay').textContent = this.value + '%';
});

// Presets
const presets = {
    'fat-bass': {
        oscA: { wave: 'sine', volume: 70, octave: -1 },
        oscB: { wave: 'sine', volume: 70, detune: 7 },
        filter: { freq: 800, res: 2 }
    },
    'acid': {
        oscA: { wave: 'sawtooth', volume: 60, octave: 0 },
        oscB: { wave: 'square', volume: 40, detune: 12 },
        filter: { freq: 500, res: 15 }
    },
    'sub': {
        oscA: { wave: 'sine', volume: 80, octave: -2 },
        oscB: { wave: 'sine', volume: 20, detune: 2 },
        filter: { freq: 200, res: 1 }
    },
    'lead': {
        oscA: { wave: 'sawtooth', volume: 50, octave: 1 },
        oscB: { wave: 'triangle', volume: 50, detune: 25 },
        filter: { freq: 2000, res: 5 }
    }
};

// Preset buttons
document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        const presetName = this.dataset.preset;
        const preset = presets[presetName];
        
        if (preset) {
            // Apply Osc A settings
            document.querySelector(`[data-osc="A"] .wave-btn.active`).classList.remove('active');
            document.querySelector(`[data-osc="A"] [data-wave="${preset.oscA.wave}"]`).classList.add('active');
            if (oscA) oscA.type = preset.oscA.wave;
            
            document.getElementById('volA').value = preset.oscA.volume;
            document.getElementById('volADisplay').textContent = preset.oscA.volume + '%';
            if (gainA) gainA.gain.rampTo(preset.oscA.volume / 100, 0.1);
            
            document.getElementById('octaveA').value = preset.oscA.octave;
            document.getElementById('octaveADisplay').textContent = preset.oscA.octave > 0 ? '+' + preset.oscA.octave : preset.oscA.octave;
            if (oscA) oscA.frequency.value = 220 * Math.pow(2, preset.oscA.octave);
            
            // Apply Osc B settings
            document.querySelector(`[data-osc="B"] .wave-btn.active`).classList.remove('active');
            document.querySelector(`[data-osc="B"] [data-wave="${preset.oscB.wave}"]`).classList.add('active');
            if (oscB) oscB.type = preset.oscB.wave;
            
            document.getElementById('volB').value = preset.oscB.volume;
            document.getElementById('volBDisplay').textContent = preset.oscB.volume + '%';
            if (gainB) gainB.gain.rampTo(preset.oscB.volume / 100, 0.1);
            
            document.getElementById('detuneB').value = preset.oscB.detune;
            document.getElementById('detuneBDisplay').textContent = preset.oscB.detune + ' cents';
            if (oscB) oscB.detune.value = preset.oscB.detune;
            
            // Apply filter settings
            document.getElementById('filterFreq').value = preset.filter.freq;
            document.getElementById('filterDisplay').textContent = preset.filter.freq + ' Hz';
            if (filter) filter.frequency.rampTo(preset.filter.freq, 0.1);
            
            document.getElementById('filterRes').value = preset.filter.res;
            document.getElementById('resDisplay').textContent = preset.filter.res;
            if (filter) filter.Q.value = preset.filter.res;
        }
    });
});