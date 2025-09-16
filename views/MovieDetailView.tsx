import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MovieDetails, TheaterShowtimes, Booking } from '../types';
import { fetchMovieDetails } from '../services/geminiService';
import Spinner from '../components/Spinner';
import { CalendarIcon, ClockIcon, PlayIcon } from '../components/Icons';
import SeatSelector from '../components/SeatSelector';
import PaymentModal from '../components/PaymentModal';
import BookingConfirmationModal from '../components/BookingConfirmationModal';
import { useAuth } from '../contexts/AuthContext';

interface ProceedToPaymentDetails {
    seatCount: number;
    totalCost: number;
}

const MovieDetailView: React.FC = () => {
  const { title } = useParams<{ title: string }>();
  const [movie, setMovie] = useState<MovieDetails | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedShowtime, setSelectedShowtime] = useState<{ theater: string; time: string; format: string} | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [pendingBooking, setPendingBooking] = useState<ProceedToPaymentDetails | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const { currentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (title) {
      const decodedTitle = decodeURIComponent(title);
      setLoading(true);
      setError(null);
      setMovie(null);
      setSelectedShowtime(null); 
      setConfirmedBooking(null);
      fetchMovieDetails(decodedTitle)
        .then(data => {
          setMovie(data);
          setLoading(false);
        })
        .catch(err => {
          setError(err.message || 'Failed to load movie details. The AI might be taking a coffee break.');
          setLoading(false);
          console.error(err);
        });
    }
  }, [title]);

  const handleProceedToPayment = (details: ProceedToPaymentDetails) => {
    if (!movie || !selectedShowtime) return;
    
    if (!currentUser) {
        navigate('/login', { state: { from: { pathname: `/movie/${encodeURIComponent(movie.title)}` } }});
        return;
    }

    setPendingBooking(details);
    setIsPaymentModalOpen(true);
  };

  const handlePaymentSuccess = (paymentMethod: string) => {
    if (!movie || !selectedShowtime || !pendingBooking || !currentUser) return;
    
    const { seatCount, totalCost } = pendingBooking;
    
    const newBooking: Booking = {
        id: `${Date.now()}-${movie.id}-${Math.random()}`,
        userEmail: currentUser.email,
        movieTitle: movie.title,
        posterUrl: `https://picsum.photos/seed/${movie.id}/400/600`,
        theater: selectedShowtime.theater,
        showtime: `${selectedShowtime.time} - ${selectedShowtime.format}`,
        seatCount,
        totalCost,
        bookingDate: new Date().toISOString(),
        paymentMethod,
    };

    const existingBookings: Booking[] = JSON.parse(localStorage.getItem('bookings') || '[]');
    localStorage.setItem('bookings', JSON.stringify([...existingBookings, newBooking]));

    setIsPaymentModalOpen(false);
    setConfirmedBooking(newBooking);
    setSelectedShowtime(null);
    setPendingBooking(null);
  };

  const handleCloseConfirmation = () => {
    setConfirmedBooking(null);
    navigate('/');
  };

  if (loading) return <Spinner message="Loading movie details..." />;
  if (error) return <p className="text-center text-brand-primary py-10">{error}</p>;
  if (!movie) return <p className="text-center text-brand-muted py-10">Movie not found.</p>;

  const posterUrl = `https://picsum.photos/seed/${movie.id}/500/750`;

  return (
    <div className="animate-fade-in">
        
        {confirmedBooking && (
            <BookingConfirmationModal 
                isOpen={!!confirmedBooking}
                onClose={handleCloseConfirmation}
                booking={confirmedBooking}
            />
        )}

        {isPaymentModalOpen && pendingBooking && movie && (
            <PaymentModal
                isOpen={isPaymentModalOpen}
                onClose={() => setIsPaymentModalOpen(false)}
                onPaymentSuccess={handlePaymentSuccess}
                totalAmount={pendingBooking.totalCost}
                movieTitle={movie.title}
            />
        )}

        <div className="md:flex gap-8">
            <div className="flex-shrink-0 md:w-1/3 lg:w-1/4 mb-6 md:mb-0 relative group">
                <img src={posterUrl} alt={movie.title} className="rounded-lg shadow-lg w-full" />
                {movie.trailerUrl && (
                  <a
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${movie.title} Tamil movie official trailer`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute inset-0 w-full h-full flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg cursor-pointer"
                    aria-label={`Search for ${movie.title} Tamil movie trailer on YouTube`}
                  >
                    <div className="flex items-center gap-3 text-white bg-brand-primary/80 backdrop-blur-sm hover:bg-brand-primary px-6 py-3 rounded-full font-bold transition-all transform scale-90 group-hover:scale-100">
                      <PlayIcon className="w-6 h-6" />
                      <span>Watch Trailer</span>
                    </div>
                  </a>
                )}
            </div>
            <div className="flex-grow">
                <h1 className="text-4xl lg:text-5xl font-bold text-white">{movie.title}</h1>
                <div className="flex items-center gap-4 mt-2 text-brand-muted flex-wrap">
                    <span>{movie.year}</span>
                    <span className="w-1.5 h-1.5 bg-brand-muted rounded-full"></span>
                    <span>{movie.rating}</span>
                    <span className="w-1.5 h-1.5 bg-brand-muted rounded-full"></span>
                    <span>{movie.genre}</span>
                    <span className="w-1.5 h-1.5 bg-brand-muted rounded-full"></span>
                    <span>{movie.duration}</span>
                </div>
                <p className="mt-6 text-lg text-brand-secondary/90 leading-relaxed">{movie.synopsis}</p>
                <div className="mt-6 space-y-2">
                    <p><strong className="font-semibold text-white">Director:</strong> {movie.director}</p>
                    <p><strong className="font-semibold text-white">Cast:</strong> {movie.cast.join(', ')}</p>
                </div>
            </div>
        </div>
        
        <div className="mt-12 animate-slide-in-up" style={{ animationDelay: '200ms' }}>
            <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3"><CalendarIcon className="w-7 h-7" /> Showtimes</h2>
            <div className="space-y-8">
                {movie.showtimesByTheater.map((item: TheaterShowtimes) => (
                    <div key={item.theater.name} className="bg-brand-surface p-6 rounded-lg">
                        <h3 className="text-2xl font-semibold text-white">{item.theater.name}</h3>
                        <p className="text-brand-muted mb-4">{item.theater.location}</p>
                        <div className="flex flex-wrap gap-3">
                            {item.showtimes.map(show => (
                                <button
                                    key={`${item.theater.name}-${show.time}`}
                                    onClick={() => setSelectedShowtime({ theater: item.theater.name, time: show.time, format: show.format })}
                                    className="border border-brand-primary text-brand-primary px-4 py-2 rounded-md hover:bg-brand-primary hover:text-white transition-all transform hover:scale-105 active:scale-100 focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-opacity-50"
                                >
                                    <span className="font-bold">{show.time}</span>
                                    <span className="text-xs ml-2">{show.format}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
        
        {selectedShowtime && (
            <div className="mt-12 bg-brand-surface p-6 rounded-lg animate-slide-in-up" style={{ animationDelay: '400ms' }}>
                 <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3"><ClockIcon className="w-7 h-7" /> Select Seats</h2>
                 <p className="text-brand-muted mb-6">For {selectedShowtime.theater} at {selectedShowtime.time} ({selectedShowtime.format})</p>
                <SeatSelector onProceed={handleProceedToPayment} />
            </div>
        )}
    </div>
  );
};

export default MovieDetailView;