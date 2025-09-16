import React from 'react';

export const AdminPlaceholder: React.FC<{ title?: string }> = ({ title = "Module" }) => (
    <div>
        <h1 className="text-3xl font-bold text-white mb-6">{title}</h1>
        <div className="bg-brand-bg p-8 rounded-lg text-center">
            <p className="text-brand-muted">The "{title}" module is under construction.</p>
            <p className="text-sm text-brand-muted/70 mt-2">This feature will be available in a future update.</p>
        </div>
    </div>
);


export const AdminMovies: React.FC = () => <AdminPlaceholder title="Movie Management" />;
export const AdminTheaters: React.FC = () => <AdminPlaceholder title="Theater Management" />;
export const AdminShowtimes: React.FC = () => <AdminPlaceholder title="Showtime Management" />;
export const AdminReports: React.FC = () => <AdminPlaceholder title="Revenue Reports" />;
export const AdminFeedback: React.FC = () => <AdminPlaceholder title="User Feedback" />;
export const AdminSettings: React.FC = () => <AdminPlaceholder title="System Settings" />;
