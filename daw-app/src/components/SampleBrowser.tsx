import React, { useState } from 'react';
import { SAMPLE_LIBRARY, getSamplesByCategory, Sample } from '../utils/sampleLibrary';
import '../styles/SampleBrowser.css';

interface SampleBrowserProps {
  trackId: string;
  trackName: string;
  onSelectSample: (trackId: string, url: string) => void;
  onClose: () => void;
}

const SampleBrowser: React.FC<SampleBrowserProps> = ({ 
  trackId, 
  trackName, 
  onSelectSample, 
  onClose 
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [audio] = useState(() => new Audio());

  const categories = ['all', 'kick', 'snare', 'hihat', 'clap', 'percussion', 'bass', 'lead', 'vocal'];

  const getFilteredSamples = (): Sample[] => {
    let samples = selectedCategory === 'all' 
      ? SAMPLE_LIBRARY 
      : getSamplesByCategory(selectedCategory);

    if (searchQuery) {
      samples = samples.filter(sample =>
        sample.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sample.tags.some(tag => tag.includes(searchQuery.toLowerCase()))
      );
    }

    return samples;
  };

  const handlePreview = (url: string) => {
    if (previewUrl === url) {
      audio.pause();
      setPreviewUrl(null);
    } else {
      audio.src = url;
      audio.play();
      setPreviewUrl(url);
    }
  };

  const handleSelect = (sample: Sample) => {
    audio.pause();
    onSelectSample(trackId, sample.url);
    onClose();
  };

  const handleDragStart = (e: React.DragEvent, sample: Sample) => {
    e.dataTransfer.setData('sampleUrl', sample.url);
    e.dataTransfer.setData('sampleName', sample.name);
    e.dataTransfer.effectAllowed = 'copy';
  };

  React.useEffect(() => {
    return () => {
      audio.pause();
    };
  }, [audio]);

  return (
    <div className="sample-browser-overlay">
      <div className="sample-browser">
        <div className="sample-browser-header">
          <h3>Select Sample for {trackName}</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        
        <div className="sample-browser-controls">
          <input
            type="text"
            placeholder="Search samples..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          
          <div className="category-filters">
            {categories.map(category => (
              <button
                key={category}
                className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="samples-grid">
          {getFilteredSamples().map(sample => (
            <div 
              key={sample.id} 
              className="sample-item"
              draggable
              onDragStart={(e) => handleDragStart(e, sample)}
            >
              <div className="sample-info">
                <h4>{sample.name}</h4>
                <div className="sample-tags">
                  {sample.tags.map(tag => (
                    <span key={tag} className="tag">{tag}</span>
                  ))}
                </div>
              </div>
              <div className="sample-actions">
                <button
                  className={`preview-btn ${previewUrl === sample.url ? 'playing' : ''}`}
                  onClick={() => handlePreview(sample.url)}
                >
                  {previewUrl === sample.url ? '⏸' : '▶'}
                </button>
                <button
                  className="select-btn"
                  onClick={() => handleSelect(sample)}
                >
                  Select
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SampleBrowser;