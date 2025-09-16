import React from 'react';
import { Movie } from '../types';
import MovieCard from './MovieCard';
import Spinner from './Spinner';

interface MovieListProps {
  title: string;
  movies: Movie[];
  isLoading: boolean;
  error: string | null;
}

const MovieList: React.FC<MovieListProps> = ({ title, movies, isLoading, error }) => {
  if (isLoading) {
    return (
      <div>
        <h2 className="text-2xl md:text-3xl font-bold mb-4 text-white">{title}</h2>
        <Spinner message={`Loading ${title} movies...`} />
      </div>
    );
  }

  if (error) {
    return <p className="text-brand-primary text-center py-8">{error}</p>;
  }

  return (
    <div className="mb-12 animate-slide-in-up">
      <h2 className="text-2xl md:text-3xl font-bold mb-6 text-white">{title}</h2>
      <div className="flex overflow-x-auto space-x-6 pb-4 -mx-4 px-4">
        {movies.map(movie => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>
    </div>
  );
};

export default MovieList;