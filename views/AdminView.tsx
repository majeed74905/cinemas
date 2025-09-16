import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { ChartBarIcon, TicketIcon, UsersIcon, TagIcon, CogIcon, FilmIcon } from '../components/Icons';
import AdminDashboard from './admin/AdminDashboard';
import AdminBookings from './admin/AdminBookings';
import AdminUsers from './admin/AdminUsers';
import AdminDiscounts from './admin/AdminDiscounts';
import { AdminPlaceholder, AdminMovies, AdminTheaters, AdminShowtimes, AdminReports, AdminFeedback, AdminSettings } from './admin/AdminPlaceholders';

const AdminView: React.FC = () => {
    const location = useLocation();

    const navItems = [
      { path: '/admin', exact: true, label: 'Dashboard', icon: ChartBarIcon },
      { path: '/admin/bookings', label: 'Bookings', icon: TicketIcon },
      { path: '/admin/users', label: 'Users', icon: UsersIcon },
      { path: '/admin/discounts', label: 'Discounts', icon: TagIcon },
      { path: '/admin/movies', label: 'Movies', icon: FilmIcon },
      { path: '/admin/theaters', label: 'Theaters', icon: AdminPlaceholder },
      { path: '/admin/showtimes', label: 'Showtimes', icon: AdminPlaceholder },
      { path: '/admin/reports', label: 'Reports', icon: AdminPlaceholder },
      { path: '/admin/feedback', label: 'Feedback', icon: AdminPlaceholder },
      { path: '/admin/settings', label: 'Settings', icon: CogIcon },
      { path: '/admin/analytics', label: 'Analytics', icon: AdminPlaceholder },
    ];

    return (
        <div className="flex flex-col md:flex-row gap-8 min-h-[calc(100vh-200px)]">
            <aside className="md:w-64 flex-shrink-0 animate-slide-in-up">
                <h1 className="text-2xl font-bold text-white mb-6">Admin Menu</h1>
                <nav className="flex flex-row md:flex-col overflow-x-auto md:overflow-x-visible pb-4 md:pb-0">
                    <ul className="flex flex-row md:flex-col gap-2 w-full">
                        {navItems.map(item => {
                            const isActive = item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path);
                            return (
                                <li key={item.path}>
                                    <Link 
                                        to={item.path}
                                        className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors text-sm md:text-base font-medium whitespace-nowrap ${
                                            isActive 
                                            ? 'bg-brand-primary text-white shadow-lg' 
                                            : 'text-brand-muted hover:bg-brand-surface hover:text-brand-secondary'
                                        }`}
                                    >
                                        <item.icon className="w-5 h-5 flex-shrink-0" />
                                        {item.label}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>
            </aside>
            <main className="flex-grow bg-brand-surface rounded-lg p-6 animate-fade-in">
                 <Routes>
                    <Route path="/" element={<AdminDashboard />} />
                    <Route path="/bookings" element={<AdminBookings />} />
                    <Route path="/users" element={<AdminUsers />} />
                    <Route path="/discounts" element={<AdminDiscounts />} />
                    <Route path="/movies" element={<AdminMovies />} />
                    <Route path="/theaters" element={<AdminTheaters />} />
                    <Route path="/showtimes" element={<AdminShowtimes />} />
                    <Route path="/reports" element={<AdminReports />} />
                    <Route path="/feedback" element={<AdminFeedback />} />
                    <Route path="/settings" element={<AdminSettings />} />
                    <Route path="/analytics" element={<AdminPlaceholder title="Analytics" />} />
                </Routes>
            </main>
        </div>
    );
};

export default AdminView;
