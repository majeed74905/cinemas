
import React from 'react';
import { Link } from 'react-router-dom';
import { Movie } from '../types';

interface MovieCardProps {
  movie: Movie;
}

const MovieCard: React.FC<MovieCardProps> = ({ movie }) => {
  const posterUrl = `https://picsum.photos/seed/${movie.id}/400/600`;
  
  return (
    <Link to={`/movie/${encodeURIComponent(movie.title)}`} className="group flex-shrink-0 w-48 md:w-56">
      <div className="rounded-lg overflow-hidden bg-brand-surface shadow-lg transform transition-all duration-300 group-hover:scale-105 group-hover:shadow-brand-primary/30">
        <img src={posterUrl} alt={movie.title} className="w-full h-72 md:h-80 object-cover" />
        <div className="p-4">
          <h3 className="text-md md:text-lg font-bold truncate text-brand-secondary group-hover:text-white">{movie.title}</h3>
          <p className="text-sm text-brand-muted">{movie.genre}</p>
        </div>
      </div>
    </Link>
  );
};

export default MovieCard;
