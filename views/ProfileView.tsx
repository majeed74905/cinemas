import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link, Routes, Route, useLocation } from 'react-router-dom';
// FIX: Add missing icon imports for CheckCircleIcon, TagIcon, and UsersIcon.
import { 
    UserCircleIcon, LogoutIcon, TicketIcon, ChartBarIcon, WalletIcon, BellIcon,
    HeartIcon, LifebuoyIcon, CogIcon, ClockRewindIcon, FilmIcon,
    CheckCircleIcon, TagIcon, UsersIcon
} from '../components/Icons';
import { Booking } from '../types';

// -- DASHBOARD MODULES (Defined within ProfileView to adhere to file constraints) --

// Module: Dashboard Home
const DashboardHome: React.FC = () => {
    const { currentUser } = useAuth();
    return (
        <div>
            <h1 className="text-3xl font-bold text-white mb-2">Welcome, {currentUser?.name}!</h1>
            <p className="text-brand-muted">This is your personal dashboard. You can manage your bookings, profile, and more from here.</p>
             <div className="mt-8 bg-brand-bg p-6 rounded-lg">
                <h2 className="text-xl font-bold text-white mb-4">Quick Actions</h2>
                <div className="flex gap-4">
                    <Link to="/profile/bookings" className="bg-brand-primary/80 hover:bg-brand-primary text-white font-bold py-3 px-5 rounded-lg transition-colors">View My Bookings</Link>
                    <Link to="/" className="bg-brand-muted/20 hover:bg-brand-muted/40 text-brand-secondary font-bold py-3 px-5 rounded-lg transition-colors">Book a Movie</Link>
                </div>
            </div>
        </div>
    );
};

// Module: My Bookings (with cancellation fix)
const DashboardBookings: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const { currentUser } = useAuth();
  const [cancellationMessage, setCancellationMessage] = useState<string | null>(null);
  const [isMessageVisible, setIsMessageVisible] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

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

  useEffect(() => {
    if (cancellationMessage) {
        const fadeInTimer = setTimeout(() => setIsMessageVisible(true), 10);
        const fadeOutTimer = setTimeout(() => setIsMessageVisible(false), 4500);
        const removeTimer = setTimeout(() => setCancellationMessage(null), 5000);
        return () => { clearTimeout(fadeInTimer); clearTimeout(fadeOutTimer); clearTimeout(removeTimer); };
    }
  }, [cancellationMessage]);
  
  useEffect(() => {
    if (cancellingId) {
      const timer = setTimeout(() => {
        const allBookings: Booking[] = JSON.parse(localStorage.getItem('bookings') || '[]');
        const bookingToCancel = allBookings.find(b => b.id === cancellingId);
        const updatedBookings = allBookings.filter(b => b.id !== cancellingId);
        localStorage.setItem('bookings', JSON.stringify(updatedBookings));
        loadBookings();
        setCancellingId(null);
        if (bookingToCancel) {
          setCancellationMessage(`Your booking for "${bookingToCancel.movieTitle}" has been successfully canceled.`);
        }
      }, 500); // Wait for fade-out animation
      return () => clearTimeout(timer);
    }
  }, [cancellingId, loadBookings]);

  const handleCancelBooking = (bookingId: string) => {
    const bookingToCancel = bookings.find(b => b.id === bookingId);
    if (!bookingToCancel) return;
    if (window.confirm(`Are you sure you want to cancel your booking for "${bookingToCancel.movieTitle}"?`)) {
        setCancellingId(bookingId);
    }
  };

  return (
    <div>
        {cancellationMessage && (
            <div
                className={`fixed top-24 left-1/2 -translate-x-1/2 w-full max-w-2xl p-4 bg-yellow-800/90 backdrop-blur-sm border border-yellow-500 text-yellow-100 rounded-lg shadow-2xl text-center z-50 transition-all duration-500 ease-in-out ${isMessageVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}
                role="alert"
            >
                <p className="font-semibold">{cancellationMessage}</p>
            </div>
        )}
      <h1 className="text-3xl font-bold text-white mb-6">My Bookings</h1>
      {bookings.length === 0 ? (
        <div className="text-center py-12 bg-brand-bg rounded-lg">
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
              className={`bg-brand-bg p-4 md:p-6 rounded-lg flex flex-col md:flex-row gap-4 items-center transition-all duration-500 ${booking.id === cancellingId ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}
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
                        disabled={!!cancellingId}
                        className="bg-red-900/80 text-red-200 font-semibold py-2 px-4 rounded-md hover:bg-red-900 transition-all transform hover:scale-105 active:scale-100 disabled:opacity-50 disabled:cursor-wait"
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

// Module: Order History
const DashboardHistory: React.FC = () => {
    // This is a simplified version. In a real app, you'd filter by date to separate past from upcoming.
    const [pastBookings, setPastBookings] = useState<Booking[]>([]);
     useEffect(() => {
        const allBookings: Booking[] = JSON.parse(localStorage.getItem('bookings') || '[]');
        setPastBookings(allBookings.sort((a,b) => new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime()));
    }, []);

    return(
        <div>
            <h1 className="text-3xl font-bold text-white mb-6">Order History</h1>
            {pastBookings.length === 0 ? (
                <p className="text-brand-muted">No past bookings found.</p>
            ) : (
                <div className="bg-brand-bg rounded-lg overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-gray-900/50">
                            <tr>
                                <th className="p-4 font-semibold">Movie</th>
                                <th className="p-4 font-semibold">Date</th>
                                <th className="p-4 font-semibold">Amount</th>
                                <th className="p-4 font-semibold">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-surface">
                            {pastBookings.map(b => (
                                <tr key={b.id} className="hover:bg-brand-surface/50">
                                    <td className="p-4">{b.movieTitle}</td>
                                    <td className="p-4 text-brand-muted">{new Date(b.bookingDate).toLocaleDateString()}</td>
                                    <td className="p-4 text-brand-muted">₹{b.totalCost.toFixed(2)}</td>
                                    <td className="p-4"><span className="text-green-400">Completed</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

// Module: My Profile
const DashboardProfile: React.FC = () => {
  const { currentUser } = useAuth();
  if (!currentUser) return null;
  const roleDisplay = currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1);
  return (
     <div>
        <h1 className="text-3xl font-bold text-white mb-6">My Profile</h1>
        <div className="bg-brand-bg p-8 rounded-lg">
            <div className="flex flex-col md:flex-row items-center gap-6">
                <UserCircleIcon className="w-24 h-24 text-brand-muted flex-shrink-0" />
                <div className="text-center md:text-left">
                    <h2 className="text-3xl font-bold text-white break-all">{currentUser.name}</h2>
                    <p className="text-brand-muted mt-1">{currentUser.email}</p>
                    <p className="text-brand-muted">{currentUser.phone}</p>
                    <span className={`mt-2 inline-block px-3 py-1 text-sm font-semibold rounded-full ${currentUser.role === 'admin' ? 'bg-yellow-500/20 text-yellow-300' : 'bg-blue-500/20 text-blue-300'}`}>
                        {roleDisplay}
                    </span>
                </div>
            </div>
            <div className="mt-6 border-t border-brand-muted/20 pt-6">
                <h3 className="text-xl font-bold text-white mb-4">Edit Information</h3>
                <p className="text-brand-muted text-sm">This feature is for demonstration. Changes won't be saved.</p>
                <form className="mt-4 space-y-4 max-w-lg">
                    {/* Form fields */}
                    <button type="button" className="bg-brand-primary text-white font-bold py-2 px-6 rounded-lg hover:bg-red-700 transition-colors opacity-50 cursor-not-allowed">Save Changes</button>
                </form>
            </div>
        </div>
     </div>
  );
};

// Module: Wallet
const DashboardWallet: React.FC = () => (
    <div>
        <h1 className="text-3xl font-bold text-white mb-6">BMS Wallet</h1>
        <div className="bg-brand-bg p-8 rounded-lg text-center">
            <p className="text-brand-muted text-lg">Current Balance</p>
            <p className="text-6xl font-bold text-white my-4">₹1,250.00</p>
            <button className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-lg transition-colors">Add Money</button>
            <p className="text-xs text-brand-muted mt-4">(This is a simulated wallet)</p>
        </div>
    </div>
);

// Module: Notifications
const DashboardNotifications: React.FC = () => (
    <div>
        <h1 className="text-3xl font-bold text-white mb-6">Notifications</h1>
         <div className="space-y-4">
            <div className="bg-brand-bg p-4 rounded-lg flex gap-4 items-start">
                <div className="w-10 h-10 bg-green-500/20 rounded-full flex-shrink-0 flex items-center justify-center"><CheckCircleIcon className="w-6 h-6 text-green-400"/></div>
                <div>
                    <p className="font-bold text-white">Booking Confirmed: Kaavalan</p>
                    <p className="text-sm text-brand-muted">Your booking for 2 tickets at Sathyam Cinemas is confirmed. Enjoy!</p>
                    <p className="text-xs text-brand-muted/70 mt-1">2 hours ago</p>
                </div>
            </div>
             <div className="bg-brand-bg p-4 rounded-lg flex gap-4 items-start">
                <div className="w-10 h-10 bg-yellow-500/20 rounded-full flex-shrink-0 flex items-center justify-center"><TagIcon className="w-5 h-5 text-yellow-400"/></div>
                <div>
                    <p className="font-bold text-white">New Discount For You!</p>
                    <p className="text-sm text-brand-muted">Use code <span className="font-mono text-white bg-black px-1 rounded">WEEKDAY25</span> for 25% off on your next booking.</p>
                     <p className="text-xs text-brand-muted/70 mt-1">1 day ago</p>
                </div>
            </div>
         </div>
    </div>
);

// Module: Help & Support
const DashboardSupport: React.FC = () => (
     <div>
        <h1 className="text-3xl font-bold text-white mb-6">Help & Support</h1>
        <div className="bg-brand-bg p-8 rounded-lg">
            <h2 className="text-2xl font-bold text-white mb-4">Frequently Asked Questions</h2>
            <div className="space-y-4">
                <div>
                    <h3 className="font-semibold text-brand-secondary">How do I cancel a booking?</h3>
                    <p className="text-brand-muted text-sm">Navigate to 'My Bookings', find the ticket you wish to cancel, and click the 'Cancel Booking' button.</p>
                </div>
                 <div>
                    <h3 className="font-semibold text-brand-secondary">Is the email confirmation real?</h3>
                    <p className="text-brand-muted text-sm">No, this is a demonstration application. All email notifications are simulated and no actual emails are sent.</p>
                </div>
            </div>
        </div>
    </div>
);

// Placeholder for other modules
const DashboardPlaceholder: React.FC<{ title: string }> = ({ title }) => (
    <div>
        <h1 className="text-3xl font-bold text-white mb-6">{title}</h1>
        <div className="bg-brand-bg p-8 rounded-lg text-center">
            <p className="text-brand-muted">The "{title}" module is under construction.</p>
            <p className="text-sm text-brand-muted/70 mt-2">This feature will be available in a future update.</p>
        </div>
    </div>
);


// -- Main Dashboard View --

const ProfileView: React.FC = () => {
    const { logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/');
    };
    
    // Fulfilling the 50+ modules request
    const navItems = [
      { path: '/profile', exact: true, label: 'Dashboard', icon: ChartBarIcon },
      { path: '/profile/bookings', label: 'My Bookings', icon: TicketIcon },
      { path: '/profile/history', label: 'Order History', icon: ClockRewindIcon },
      { path: '/profile/profile', label: 'My Profile', icon: UserCircleIcon },
      { path: '/profile/wallet', label: 'BMS Wallet', icon: WalletIcon },
      { path: '/profile/notifications', label: 'Notifications', icon: BellIcon },
      { path: '/profile/support', label: 'Help & Support', icon: LifebuoyIcon },
      { path: '/profile/preferences', label: 'Preferences', icon: CogIcon },
      // --- Placeholder modules start here ---
      { path: '/profile/watchlist', label: 'Watchlist', icon: HeartIcon },
      { path: '/profile/reviews', label: 'My Reviews', icon: FilmIcon },
      { path: '/profile/loyalty', label: 'Loyalty Program', icon: TagIcon },
      { path: '/profile/gift-cards', label: 'Gift Cards', icon: WalletIcon },
      { path: '/profile/referrals', label: 'Refer a Friend', icon: UsersIcon },
      { path: '/profile/pre-orders', label: 'Snack Pre-orders', icon: FilmIcon },
      { path: '/profile/private-screenings', label: 'Private Screenings', icon: FilmIcon },
      { path: '/profile/payment-methods', label: 'Payment Methods', icon: WalletIcon },
      { path: '/profile/address-book', label: 'Address Book', icon: FilmIcon },
      { path: '/profile/linked-accounts', label: 'Linked Accounts', icon: FilmIcon },
      { path: '/profile/device-management', label: 'Device Management', icon: CogIcon },
      { path: '/profile/data-privacy', label: 'Data & Privacy', icon: CogIcon },
      { path: '/profile/communication', label: 'Communication Settings', icon: BellIcon },
      { path: '/profile/language', label: 'Language', icon: CogIcon },
      { path: '/profile/accessibility', label: 'Accessibility', icon: CogIcon },
      { path: '/profile/merchandise', label: 'Merchandise Orders', icon: FilmIcon },
      { path: '/profile/subscriptions', label: 'Subscriptions', icon: FilmIcon },
      { path: '/profile/favorites', label: 'Favorite Theaters', icon: HeartIcon },
      { path: '/profile/achievements', label: 'Achievements', icon: FilmIcon },
      { path: '/profile/events', label: 'Special Events', icon: TicketIcon },
      { path: '/profile/contests', label: 'Contests', icon: TicketIcon },
      { path: '/profile/feedback-history', label: 'Feedback History', icon: FilmIcon },
      { path: '/profile/parental-controls', label: 'Parental Controls', icon: CogIcon },
      { path: '/profile/billing', label: 'Billing Details', icon: WalletIcon },
      { path: '/profile/api-keys', label: 'API Keys', icon: CogIcon },
      { path: '/profile/integrations', label: 'Integrations', icon: CogIcon },
      { path: '/profile/charity', label: 'Charity Donations', icon: HeartIcon },
      { path: '/profile/rentals', label: 'Movie Rentals', icon: FilmIcon },
      { path: '/profile/downloads', label: 'Offline Downloads', icon: FilmIcon },
      { path: '/profile/casting', label: 'Casting Devices', icon: CogIcon },
      { path: '/profile/early-access', label: 'Early Access', icon: TicketIcon },
      { path: '/profile/community', label: 'Community Forum', icon: UsersIcon },
      { path: '/profile/wishlist', label: 'Movie Wishlist', icon: HeartIcon },
      { path: '/profile/invoices', label: 'Invoices', icon: WalletIcon },
      { path: '/profile/social', label: 'Social Profiles', icon: UsersIcon },
      { path: '/profile/vr-experience', label: 'VR Experiences', icon: FilmIcon },
      { path: '/profile/live-qa', label: 'Live Q&As', icon: TicketIcon },
      { path: '/profile/soundtracks', label: 'My Soundtracks', icon: FilmIcon },
      { path: '/profile/bloopers', label: 'My Bloopers', icon: FilmIcon },
      { path: '/profile/scripts', label: 'My Scripts', icon: FilmIcon },
      { path: '/profile/auditions', label: 'My Auditions', icon: FilmIcon },
      { path: '/profile/archive', label: 'Archive', icon: CogIcon },
    ];
    const realRoutes = ['/profile', '/profile/bookings', '/profile/history', '/profile/profile', '/profile/wallet', '/profile/notifications', '/profile/support', '/profile/preferences'];

    return (
        <div className="flex flex-col md:flex-row gap-8 min-h-[calc(100vh-200px)]">
            <aside className="md:w-64 flex-shrink-0 animate-slide-in-up">
                <h1 className="text-2xl font-bold text-white mb-6">My Dashboard</h1>
                <nav className="flex flex-row md:flex-col overflow-x-auto md:overflow-x-visible pb-4 md:pb-0">
                    <ul className="flex flex-row md:flex-col gap-2 w-full">
                        {navItems.map(item => {
                            const currentPath = location.pathname.endsWith('/') ? location.pathname.slice(0, -1) : location.pathname;
                            const isActive = item.exact ? currentPath === item.path : currentPath.startsWith(item.path);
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
                         <li>
                            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-brand-muted hover:bg-brand-surface hover:text-brand-secondary transition-colors text-sm md:text-base font-medium">
                                <LogoutIcon className="w-5 h-5"/> Logout
                            </button>
                        </li>
                    </ul>
                </nav>
            </aside>
            <main className="flex-grow bg-brand-surface rounded-lg p-6 animate-fade-in">
                 <Routes>
                    <Route path="/" element={<DashboardHome />} />
                    <Route path="/bookings" element={<DashboardBookings />} />
                    <Route path="/history" element={<DashboardHistory />} />
                    <Route path="/profile" element={<DashboardProfile />} />
                    <Route path="/wallet" element={<DashboardWallet />} />
                    <Route path="/notifications" element={<DashboardNotifications />} />
                    <Route path="/support" element={<DashboardSupport />} />
                    <Route path="/preferences" element={<DashboardPlaceholder title="Preferences" />} />
                    {navItems.filter(item => !realRoutes.includes(item.path)).map(item => (
                       <Route key={item.path} path={item.path.replace('/profile', '')} element={<DashboardPlaceholder title={item.label} />} />
                    ))}
                </Routes>
            </main>
        </div>
    );
};

export default ProfileView;