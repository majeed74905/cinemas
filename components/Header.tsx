import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FilmIcon, SearchIcon, UserCircleIcon, LogoutIcon } from './Icons';
import { useAuth } from '../contexts/AuthContext';

const Header: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/movie/${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="bg-brand-surface/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center gap-4">
        <Link to="/" className="flex items-center gap-3 text-2xl font-bold text-white hover:text-brand-primary transition-colors flex-shrink-0">
          <FilmIcon className="w-8 h-8" />
          <h1>BMS Cinemas</h1>
        </Link>
        
        <div className="flex-grow flex justify-center px-4">
          <form onSubmit={handleSearchSubmit} className="relative w-full max-w-md">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for a movie..."
              className="w-full bg-brand-bg border border-brand-muted/30 rounded-full py-2 pl-10 pr-4 text-brand-secondary placeholder-brand-muted focus:outline-none focus:ring-2 focus:ring-brand-primary/50 focus:border-brand-primary transition-colors"
              aria-label="Search for a movie"
            />
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-muted pointer-events-none" />
          </form>
        </div>

        <nav className="flex items-center gap-4 md:gap-6 flex-shrink-0">
          {currentUser ? (
            <>
               <span className="text-brand-secondary hidden md:inline flex items-center gap-2">
                 <UserCircleIcon className="w-6 h-6"/> {currentUser.name}
               </span>
               <Link to="/bookings" className="text-brand-muted hover:text-brand-secondary transition-colors font-medium text-sm md:text-base">My Bookings</Link>
              <button onClick={handleLogout} className="text-brand-muted hover:text-brand-secondary transition-colors font-medium flex items-center gap-2 text-sm md:text-base">
                <LogoutIcon className="w-5 h-5" /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-brand-muted hover:text-brand-secondary transition-colors font-medium">Login</Link>
              <Link to="/register" className="bg-brand-primary px-4 py-2 rounded-md text-white font-bold hover:bg-red-700 transition-colors">Register</Link>
            </>
          )}
        </nav>
      </div>
       <div className="h-0.5 bg-gradient-to-r from-transparent via-brand-primary to-transparent"></div>
    </header>
  );
};

export default Header;
