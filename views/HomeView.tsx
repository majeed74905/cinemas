import React, { useState, useEffect } from 'react';
import { Movie } from '../types';
import { fetchMovieLists } from '../services/geminiService';
import MovieList from '../components/MovieList';

const HomeView: React.FC = () => {
  const [nowShowing, setNowShowing] = useState<Movie[]>([]);
  const [comingSoon, setComingSoon] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadMovies = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const { nowShowing, comingSoon } = await fetchMovieLists();
        setNowShowing(nowShowing);
        setComingSoon(comingSoon);
      } catch (err: any) {
        console.error('Error fetching movie lists:', err);
        setError(err.message || 'Could not load movies. The AI might be busy watching the latest Tamil blockbusters.');
      } finally {
        setIsLoading(false);
      }
    };

    loadMovies();
  }, []);

  if (error) {
    return <p className="text-brand-primary text-center py-8">{error}</p>;
  }

  return (
    <div className="space-y-12">
      <MovieList 
        title="Now Showing" 
        movies={nowShowing} 
        isLoading={isLoading}
        error={null}
      />
      <MovieList 
        title="Coming Soon" 
        movies={comingSoon} 
        isLoading={isLoading}
        error={null}
      />
    </div>
  );
};

export default HomeView;