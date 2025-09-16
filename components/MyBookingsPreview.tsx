import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Booking } from '../types';
import { Link } from 'react-router-dom';
import { TicketIcon } from './Icons';

const MyBookingsPreview: React.FC = () => {
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const { currentUser } = useAuth();

  useEffect(() => {
    if (currentUser) {
      const allBookings: Booking[] = JSON.parse(localStorage.getItem('bookings') || '[]');
      const userBookings = allBookings
        .filter(b => b.userEmail === currentUser.email)
        .sort((a, b) => new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime())
        .slice(0, 3); // Get top 3 most recent
      setRecentBookings(userBookings);
    }
  }, [currentUser]);

  if (!currentUser || recentBookings.length === 0) {
    return null;
  }

  return (
    <div className="mb-12 animate-slide-in-up bg-brand-surface p-6 rounded-lg">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl md:text-3xl font-bold text-white">My Recent Bookings</h2>
        <Link to="/profile/bookings" className="text-brand-primary hover:text-red-700 font-semibold transition-colors">
          View All
        </Link>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {recentBookings.map(booking => (
          <div key={booking.id} className="bg-brand-bg p-4 rounded-lg flex gap-4 items-center">
             <img src={booking.posterUrl} alt={booking.movieTitle} className="w-16 h-24 object-cover rounded-md flex-shrink-0" />
             <div className="overflow-hidden">
                <h3 className="text-lg font-bold text-white truncate">{booking.movieTitle}</h3>
                <p className="text-sm text-brand-muted truncate">{booking.theater}</p>
                <p className="text-xs text-brand-secondary truncate">{booking.showtime}</p>
             </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyBookingsPreview;