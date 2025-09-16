import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { FilmIcon, XIcon } from '../components/Icons';

const LoginView: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (email && password) {
      const success = login(email, password);
      if (success) {
        navigate(from, { replace: true });
      } else {
        setError("Invalid email or password. Please try again.");
      }
    }
  };

  const handleClose = () => {
    // Check if there's a history to go back to.
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate('/', { replace: true }); // Fallback to home page
    }
  };

  return (
    <div className="flex items-center justify-center py-12 animate-fade-in">
      <div className="w-full max-w-md p-8 space-y-6 bg-brand-surface rounded-lg shadow-lg relative animate-slide-in-up">
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-brand-muted hover:text-brand-secondary transition-colors"
          aria-label="Close"
        >
          <XIcon className="w-6 h-6" />
        </button>
        <div className="text-center">
            <FilmIcon className="w-12 h-12 mx-auto text-brand-primary" />
            <h2 className="mt-4 text-3xl font-bold text-white">Sign in to your account</h2>
            <p className="mt-2 text-brand-muted">
                Or <Link to="/register" className="font-medium text-brand-primary hover:text-red-700">create a new account</Link>
            </p>
        </div>
        <form className="space-y-6" onSubmit={handleSubmit}>
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-brand-secondary">
              Email address
            </label>
            <div className="mt-1">
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-white bg-brand-bg border border-brand-muted/30 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary/50"
              />
            </div>
          </div>
          <div>
            <label htmlFor="password"  className="block text-sm font-medium text-brand-secondary">Password</label>
            <div className="mt-1">
                <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3 py-2 text-white bg-brand-bg border border-brand-muted/30 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary/50"
                />
            </div>
            <p className="mt-1 text-xs text-brand-muted">Any password will work. Use 'admin@bmscinemas.com' for admin access.</p>
          </div>
          <button
            type="submit"
            className="w-full py-3 px-4 text-sm font-bold text-white bg-brand-primary rounded-md hover:bg-red-700 transition-colors disabled:bg-gray-500"
            disabled={!email || !password}
          >
            Login
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginView;
