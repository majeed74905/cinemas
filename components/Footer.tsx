
import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-brand-surface mt-12">
      <div className="container mx-auto px-4 py-6 text-center text-brand-muted">
        <p>&copy; {new Date().getFullYear()} BMS Cinemas.</p>
      </div>
    </footer>
  );
};

export default Footer;
