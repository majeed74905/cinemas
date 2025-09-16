import React, { useState, useMemo } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { FilmIcon, XIcon, AnimatedCheckCircleIcon } from '../components/Icons';

const RegisterView: React.FC = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [showSuccess, setShowSuccess] = useState(false);

    const { register } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from?.pathname || "/";

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!name) newErrors.name = 'Name is required.';
        if (!email) {
            newErrors.email = 'Email is required.';
        } else if (!/\S+@\S+\.\S+/.test(email)) {
            newErrors.email = 'Email is invalid.';
        }
        if (!phone) {
            newErrors.phone = 'Phone number is required.';
        } else if (!/^\d{10}$/.test(phone)) {
            newErrors.phone = 'Phone number must be 10 digits.';
        }
        if (!password) {
            newErrors.password = 'Password is required.';
        } else if (password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters.';
        }
        if (password !== confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match.';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (validate()) {
            const result = register({ name, email, phone, password });
            if (result.success) {
                setShowSuccess(true);
                setTimeout(() => {
                    navigate(from, { replace: true });
                }, 5000);
            } else {
                setErrors({ submit: result.message });
            }
        }
    };

    const handleClose = () => {
        if (window.history.state && window.history.state.idx > 0) {
            navigate(-1);
        } else {
            navigate('/', { replace: true });
        }
    };
    
    const isFormValid = useMemo(() => {
        return name && email && phone && password && confirmPassword && password === confirmPassword && password.length >= 6 && /^\d{10}$/.test(phone) && /\S+@\S+\.\S+/.test(email);
    }, [name, email, phone, password, confirmPassword]);

  if (showSuccess) {
      return (
          <div className="flex items-center justify-center py-12 animate-fade-in">
              <div className="w-full max-w-md p-8 space-y-6 bg-brand-surface rounded-lg shadow-lg text-center">
                  <AnimatedCheckCircleIcon className="w-16 h-16 mx-auto text-green-500" />
                  <h2 className="mt-4 text-3xl font-bold text-white">Registration Successful!</h2>
                  <p className="text-brand-muted">
                      Welcome to BMS Cinemas, <span className="font-bold text-brand-secondary">{name}</span>!
                  </p>
                  <div className="bg-brand-bg p-4 rounded-lg">
                    <p className="text-brand-secondary">
                        A confirmation email has been sent to <br />
                        <span className="font-bold text-white">{email}</span>.
                    </p>
                    <p className="text-xs text-brand-muted mt-2">
                        (This is a simulated email for demonstration purposes.)
                    </p>
                  </div>
                  <div className="mt-6">
                    <p className="text-sm text-brand-muted">
                        You will be automatically redirected shortly...
                    </p>
                    <div className="w-full bg-brand-bg rounded-full h-1 mt-2 overflow-hidden">
                        <div className="bg-brand-primary h-1 rounded-full animate-progress-bar"></div>
                    </div>
                  </div>
              </div>
          </div>
      );
  }

  return (
    <div className="flex items-center justify-center py-12 animate-fade-in">
      <div className="w-full max-w-md p-8 space-y-6 bg-brand-surface rounded-lg shadow-lg relative animate-slide-in-up">
        <button 
          onClick={handleClose} 
          className="absolute top-4 right-4 text-brand-muted hover:text-brand-secondary transition-colors"
          aria-label="Close"
        >
          <XIcon className="w-6 h-6" />
        </button>
        <div className="text-center">
            <FilmIcon className="w-12 h-12 mx-auto text-brand-primary" />
            <h2 className="mt-4 text-3xl font-bold text-white">Create a new account</h2>
            <p className="mt-2 text-brand-muted">
                Or <Link to="/login" className="font-medium text-brand-primary hover:text-red-700">sign in to your existing account</Link>
            </p>
        </div>
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
            {errors.submit && <p className="text-red-500 text-sm text-center">{errors.submit}</p>}
            <div>
                <label htmlFor="name" className="block text-sm font-medium text-brand-secondary">Full Name</label>
                <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} required className="mt-1 w-full px-3 py-2 text-white bg-brand-bg border border-brand-muted/30 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary/50" />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>
            <div>
                <label htmlFor="email" className="block text-sm font-medium text-brand-secondary">Email address</label>
                <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="mt-1 w-full px-3 py-2 text-white bg-brand-bg border border-brand-muted/30 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary/50" />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>
             <div>
                <label htmlFor="phone" className="block text-sm font-medium text-brand-secondary">Phone Number</label>
                <input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required className="mt-1 w-full px-3 py-2 text-white bg-brand-bg border border-brand-muted/30 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary/50" />
                {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
            </div>
            <div>
                <label htmlFor="password"  className="block text-sm font-medium text-brand-secondary">Password</label>
                <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="mt-1 w-full px-3 py-2 text-white bg-brand-bg border border-brand-muted/30 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary/50" />
                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
            </div>
            <div>
                <label htmlFor="confirmPassword"  className="block text-sm font-medium text-brand-secondary">Confirm Password</label>
                <input id="confirmPassword" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required className="mt-1 w-full px-3 py-2 text-white bg-brand-bg border border-brand-muted/30 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary/50" />
                {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
            </div>
            <button
                type="submit"
                className="w-full py-3 px-4 text-sm font-bold text-white bg-brand-primary rounded-md hover:bg-red-700 transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed"
                disabled={!isFormValid}
            >
                Register
            </button>
        </form>
      </div>
    </div>
  );
};

export default RegisterView;