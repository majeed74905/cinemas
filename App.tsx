import React, { useEffect } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import HomeView from './views/HomeView';
import MovieDetailView from './views/MovieDetailView';
import LoginView from './views/LoginView';
import RegisterView from './views/RegisterView';
import BookingsView from './views/BookingsView';
import Header from './components/Header';
import Footer from './components/Footer';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import { initDB } from './services/dbService';

const App: React.FC = () => {
  useEffect(() => {
    // Initialize the client-side database when the app starts
    initDB();
  }, []);

  return (
    <AuthProvider>
      <HashRouter>
        <div className="min-h-screen bg-brand-bg flex flex-col">
          <Header />
          <main className="flex-grow container mx-auto px-4 py-8">
            <Routes>
              <Route path="/" element={<HomeView />} />
              <Route path="/movie/:title" element={<MovieDetailView />} />
              <Route path="/login" element={<LoginView />} />
              <Route path="/register" element={<RegisterView />} />
              <Route 
                path="/bookings" 
                element={
                  <ProtectedRoute>
                    <BookingsView />
                  </ProtectedRoute>
                } 
              />
            </Routes>
          </main>
          <Footer />
        </div>
      </HashRouter>
    </AuthProvider>
  );
};

export default App;