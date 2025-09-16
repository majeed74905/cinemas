import React from 'react';
import { XIcon } from './Icons';

interface TrailerModalProps {
  isOpen: boolean;
  onClose: () => void;
  trailerUrl: string;
}

const TrailerModal: React.FC<TrailerModalProps> = ({ isOpen, onClose, trailerUrl }) => {
  if (!isOpen) return null;

  // Add autoplay=1 to the URL to play the video automatically
  const videoSrc = `${trailerUrl}${trailerUrl.includes('?') ? '&' : '?'}autoplay=1`;

  return (
    <div 
      className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div 
        className="bg-brand-bg rounded-lg shadow-2xl w-full max-w-4xl aspect-video relative animate-slide-in-up"
        onClick={(e) => e.stopPropagation()} // Prevent closing modal when clicking inside the player
      >
        <button 
          onClick={onClose} 
          className="absolute -top-4 -right-4 md:top-2 md:right-2 z-10 text-white bg-brand-primary rounded-full p-2 hover:bg-red-700 transition-colors"
          aria-label="Close trailer"
        >
          <XIcon className="w-6 h-6" />
        </button>
        <iframe
          className="w-full h-full rounded-lg"
          src={videoSrc}
          title="Movie Trailer"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        ></iframe>
      </div>
    </div>
  );
};

export default TrailerModal;
