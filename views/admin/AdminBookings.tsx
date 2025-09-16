import React, { useState, useEffect, useCallback } from 'react';
import { Booking } from '../../types';

const AdminBookings: React.FC = () => {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [searchTerm, setSearchTerm] = useState('');

    const loadBookings = useCallback(() => {
        const allBookings: Booking[] = JSON.parse(localStorage.getItem('bookings') || '[]');
        setBookings(allBookings.sort((a, b) => new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime()));
    }, []);

    useEffect(() => {
        loadBookings();
    }, [loadBookings]);

    const handleCancelBooking = (bookingId: string) => {
        const bookingToCancel = bookings.find(b => b.id === bookingId);
        if (window.confirm(`Are you sure you want to cancel booking for "${bookingToCancel?.movieTitle}" by ${bookingToCancel?.userEmail}?`)) {
            const updatedBookings = bookings.filter(b => b.id !== bookingId);
            localStorage.setItem('bookings', JSON.stringify(updatedBookings));
            loadBookings();
        }
    };

    const filteredBookings = bookings.filter(b => 
        b.movieTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.userEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.id.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div>
            <h1 className="text-3xl font-bold text-white mb-6">Manage Bookings</h1>
            <div className="mb-4">
                 <input
                    type="text"
                    placeholder="Search by movie, user email, or booking ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full max-w-lg px-4 py-2 text-white bg-brand-bg border border-brand-muted/30 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary/50"
                />
            </div>
            <div className="bg-brand-bg rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-900/50">
                            <tr>
                                <th className="p-4 font-semibold">Movie</th>
                                <th className="p-4 font-semibold">User</th>
                                <th className="p-4 font-semibold">Details</th>
                                <th className="p-4 font-semibold">Date</th>
                                <th className="p-4 font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-surface">
                            {filteredBookings.map(booking => (
                                <tr key={booking.id} className="hover:bg-brand-surface/50">
                                    <td className="p-4 font-medium">{booking.movieTitle}</td>
                                    <td className="p-4 text-brand-muted">{booking.userEmail}</td>
                                    <td className="p-4 text-sm">
                                        <div className="text-white">{booking.seatCount} ticket(s)</div>
                                        <div className="text-green-400">₹{booking.totalCost.toFixed(2)}</div>
                                        {booking.discountCode && <div className="text-yellow-400 text-xs">'{booking.discountCode}' used</div>}
                                    </td>
                                    <td className="p-4 text-sm text-brand-muted">{new Date(booking.bookingDate).toLocaleString()}</td>
                                    <td className="p-4">
                                        <button 
                                            onClick={() => handleCancelBooking(booking.id)}
                                            className="bg-red-900/80 text-red-200 text-xs font-semibold py-1 px-3 rounded-md hover:bg-red-900 transition-colors"
                                        >
                                            Cancel
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {filteredBookings.length === 0 && (
                    <p className="p-8 text-center text-brand-muted">
                        {bookings.length === 0 ? "No bookings have been made yet." : "No bookings match your search."}
                    </p>
                )}
            </div>
        </div>
    );
};

export default AdminBookings;
