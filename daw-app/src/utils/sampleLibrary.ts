export interface Sample {
  id: string;
  name: string;
  url: string;
  category: string;
  tags: string[];
}

export const SAMPLE_LIBRARY: Sample[] = [
  {
    id: 'kick-1',
    name: 'Classic 808 Kick',
    url: 'https://tonejs.github.io/audio/drum-samples/kick.mp3',
    category: 'kick',
    tags: ['808', 'deep', 'electronic']
  },
  {
    id: 'kick-2',
    name: 'Punchy Kick',
    url: 'https://tonejs.github.io/audio/drum-samples/kick-electro01.mp3',
    category: 'kick',
    tags: ['punchy', 'electronic', 'tight']
  },
  {
    id: 'kick-3',
    name: 'Sub Kick',
    url: 'https://tonejs.github.io/audio/drum-samples/kick-classic.mp3',
    category: 'kick',
    tags: ['sub', 'deep', 'classic']
  },
  {
    id: 'snare-1',
    name: 'Crispy Snare',
    url: 'https://tonejs.github.io/audio/drum-samples/snare-lite.mp3',
    category: 'snare',
    tags: ['crispy', 'tight', 'electronic']
  },
  {
    id: 'snare-2',
    name: 'Fat Snare',
    url: 'https://tonejs.github.io/audio/drum-samples/snare-analog.mp3',
    category: 'snare',
    tags: ['fat', 'punchy', 'analog']
  },
  {
    id: 'hihat-1',
    name: 'Closed Hi-Hat',
    url: 'https://tonejs.github.io/audio/drum-samples/hihat-closed.mp3',
    category: 'hihat',
    tags: ['closed', 'tight', 'crispy']
  },
  {
    id: 'hihat-2',
    name: 'Open Hi-Hat',
    url: 'https://tonejs.github.io/audio/drum-samples/hihat-open.mp3',
    category: 'hihat',
    tags: ['open', 'bright', 'crispy']
  },
  {
    id: 'clap-1',
    name: 'Electronic Clap',
    url: 'https://tonejs.github.io/audio/drum-samples/clap-electro.mp3',
    category: 'clap',
    tags: ['electronic', 'sharp', 'bright']
  },
  {
    id: 'percussion-1',
    name: 'Tom',
    url: 'https://tonejs.github.io/audio/drum-samples/tom-acoustic01.mp3',
    category: 'percussion',
    tags: ['tom', 'acoustic', 'organic']
  },
  {
    id: 'bass-1',
    name: 'Sub Bass Hit',
    url: 'https://tonejs.github.io/audio/berklee/gong_1.mp3',
    category: 'bass',
    tags: ['sub', 'deep', 'atmospheric']
  },
  {
    id: 'lead-1',
    name: 'Synth Lead',
    url: 'https://tonejs.github.io/audio/berklee/Guitar_btone_tikki1.mp3',
    category: 'lead',
    tags: ['guitar', 'bright', 'melodic']
  },
  {
    id: 'vocal-1',
    name: 'Vocal Sample',
    url: 'https://tonejs.github.io/audio/berklee/Analogsynth_octaves_highmid.mp3',
    category: 'vocal',
    tags: ['synth', 'processed', 'electronic']
  }
];

export const DEFAULT_SAMPLES = {
  kick: 'https://www.soundjay.com/misc/sounds/drum-1.mp3',
  bass: 'https://www.soundjay.com/misc/sounds/drum-2.mp3', 
  lead: 'https://www.soundjay.com/misc/sounds/drum-3.mp3',
  vocal: 'https://www.soundjay.com/misc/sounds/drum-4.mp3'
};

export function getSamplesByCategory(category: string): Sample[] {
  return SAMPLE_LIBRARY.filter(sample => sample.category === category);
}

export function searchSamples(query: string): Sample[] {
  const lowerQuery = query.toLowerCase();
  return SAMPLE_LIBRARY.filter(sample => 
    sample.name.toLowerCase().includes(lowerQuery) ||
    sample.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
  );
}