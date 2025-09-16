import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Booking } from '../types';

const BookingsView: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const { currentUser } = useAuth();

  const loadBookings = useCallback(() => {
    if (currentUser) {
      const allBookings: Booking[] = JSON.parse(localStorage.getItem('bookings') || '[]');
      const userBookings = allBookings
        .filter(b => b.userEmail === currentUser.email)
        .sort((a, b) => new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime());
      setBookings(userBookings);
    }
  }, [currentUser]);
  
  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleCancelBooking = (bookingId: string) => {
    const bookingToCancel = bookings.find(b => b.id === bookingId);
    if (bookingToCancel && window.confirm(`Are you sure you want to cancel your booking for "${bookingToCancel.movieTitle}"?`)) {
      const allBookings: Booking[] = JSON.parse(localStorage.getItem('bookings') || '[]');
      const updatedBookings = allBookings.filter(b => b.id !== bookingId);
      localStorage.setItem('bookings', JSON.stringify(updatedBookings));
      loadBookings();
      alert(`Your booking for "${bookingToCancel.movieTitle}" has been successfully canceled.`);
    }
  };

  return (
    <div className="animate-fade-in">
      <h1 className="text-3xl font-bold text-white mb-6">My Bookings</h1>
      {bookings.length === 0 ? (
        <div className="text-center py-12 bg-brand-surface rounded-lg">
            <p className="text-lg text-brand-muted">You have no active bookings.</p>
            <Link to="/" className="mt-4 inline-block bg-brand-primary text-white font-bold py-3 px-6 rounded-lg hover:bg-red-700 transition-colors">
                Find a Movie to Watch
            </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {bookings.map((booking) => (
            <div 
              key={booking.id} 
              className="bg-brand-surface p-4 md:p-6 rounded-lg flex flex-col md:flex-row gap-4 items-center"
            >
                <img src={booking.posterUrl} alt={booking.movieTitle} className="w-24 h-36 object-cover rounded-md flex-shrink-0" />
                <div className="flex-grow text-center md:text-left">
                    <h2 className="text-2xl font-bold text-white">{booking.movieTitle}</h2>
                    <p className="text-brand-muted">{booking.theater}</p>
                    <p className="text-brand-secondary">{booking.showtime}</p>
                    <p className="text-sm text-brand-muted mt-2">{booking.seatCount} ticket(s) - Total: ₹{booking.totalCost.toFixed(2)}</p>
                </div>
                <div className="flex-shrink-0 mt-4 md:mt-0">
                    <button 
                        onClick={() => handleCancelBooking(booking.id)}
                        className="bg-red-900/80 text-red-200 font-semibold py-2 px-4 rounded-md hover:bg-red-900 transition-all transform hover:scale-105 active:scale-100"
                    >
                        Cancel Booking
                    </button>
                </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BookingsView;
