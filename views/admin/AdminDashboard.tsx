import React, { useState, useEffect } from 'react';
import { Booking, User } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

const AdminDashboard: React.FC = () => {
    const [stats, setStats] = useState({
        totalRevenue: 0,
        totalTickets: 0,
        totalBookings: 0,
        totalUsers: 0,
    });

    const { getAllUsers } = useAuth();

    useEffect(() => {
        const allBookings: Booking[] = JSON.parse(localStorage.getItem('bookings') || '[]');
        const allUsers: User[] = getAllUsers();

        const revenue = allBookings.reduce((sum, b) => sum + b.totalCost, 0);
        const tickets = allBookings.reduce((sum, b) => sum + b.seatCount, 0);
        
        setStats({
            totalRevenue: revenue,
            totalTickets: tickets,
            totalBookings: allBookings.length,
            totalUsers: allUsers.length,
        });
    }, [getAllUsers]);

    return (
        <div>
            <h1 className="text-3xl font-bold text-white mb-6">Dashboard</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-brand-bg p-6 rounded-lg">
                    <h2 className="text-lg font-semibold text-brand-muted">Total Revenue</h2>
                    <p className="text-4xl font-bold text-white mt-2">₹{stats.totalRevenue.toFixed(2)}</p>
                </div>
                <div className="bg-brand-bg p-6 rounded-lg">
                    <h2 className="text-lg font-semibold text-brand-muted">Tickets Sold</h2>
                    <p className="text-4xl font-bold text-white mt-2">{stats.totalTickets}</p>
                </div>
                 <div className="bg-brand-bg p-6 rounded-lg">
                    <h2 className="text-lg font-semibold text-brand-muted">Total Bookings</h2>
                    <p className="text-4xl font-bold text-white mt-2">{stats.totalBookings}</p>
                </div>
                <div className="bg-brand-bg p-6 rounded-lg">
                    <h2 className="text-lg font-semibold text-brand-muted">Registered Users</h2>
                    <p className="text-4xl font-bold text-white mt-2">{stats.totalUsers}</p>
                </div>
            </div>
             <div className="mt-8 bg-brand-bg p-6 rounded-lg">
                <h2 className="text-xl font-bold text-white mb-4">Welcome, Admin!</h2>
                <p className="text-brand-muted">From this dashboard, you can manage all aspects of BMS Cinemas. Use the navigation on the left to manage bookings, view users, create discounts, and more.</p>
            </div>
        </div>
    );
};

export default AdminDashboard;
