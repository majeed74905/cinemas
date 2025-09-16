import React, { useState } from 'react';
import { XIcon, MotorcycleIcon, GooglePayLogoIcon } from './Icons';
import Spinner from './Spinner';

interface PaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onPaymentSuccess: (paymentMethod: string) => void;
    totalAmount: number;
    movieTitle: string;
}

const PaymentModal: React.FC<PaymentModalProps> = ({ isOpen, onClose, onPaymentSuccess, totalAmount, movieTitle }) => {
    const [isProcessing, setIsProcessing] = useState(false);

    if (!isOpen) return null;
    
    const handleConfirmPayment = () => {
        setIsProcessing(true);
        setTimeout(() => {
            onPaymentSuccess('UPI QR Code');
            setIsProcessing(false);
        }, 3000); // Simulate 3 second payment processing
    };

    const upiId = 'majeed74905@okicici';
    const payeeName = 'Mohammed Majeed';
    const qrData = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(payeeName)}&am=${totalAmount.toFixed(2)}&cu=INR&tn=Booking for ${encodeURIComponent(movieTitle)}`;
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=${encodeURIComponent(qrData)}`;

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 animate-fade-in" role="dialog" aria-modal="true">
            <div className="bg-brand-surface rounded-lg shadow-2xl w-full max-w-sm p-6 relative animate-slide-in-up" style={{animationDelay: '100ms'}}>
                {isProcessing ? (
                    <div className="flex flex-col items-center justify-center h-96">
                         <Spinner message="Confirming your payment..." />
                         <p className="text-sm text-brand-muted mt-2">Please wait.</p>
                    </div>
                ) : (
                    <>
                        <button onClick={onClose} className="absolute top-4 right-4 text-brand-muted hover:text-white transition-colors" aria-label="Close payment modal">
                            <XIcon className="w-6 h-6" />
                        </button>

                        <div className="flex items-center gap-3">
                           <MotorcycleIcon />
                           <h2 className="text-xl font-semibold text-white">{payeeName}</h2>
                        </div>
                        
                        <div className="my-6 flex flex-col items-center">
                            <div className="p-4 bg-white rounded-xl shadow-lg relative">
                                <img src={qrUrl} alt="UPI Payment QR Code" className="w-56 h-56 rounded-lg"/>
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                    <GooglePayLogoIcon className="w-12 h-12"/>
                                </div>
                            </div>
                            <p className="mt-4 font-semibold text-brand-secondary tracking-wider">
                                UPI ID: {upiId}
                            </p>
                        </div>
                        
                        <div className="text-center">
                            <p className="text-sm text-brand-muted">Total Amount</p>
                            <p className="text-3xl font-bold text-white">₹{totalAmount.toFixed(2)}</p>
                        </div>

                        <button
                            onClick={handleConfirmPayment}
                            className="w-full mt-6 bg-brand-primary text-white font-bold py-3 px-4 rounded-lg hover:bg-red-700 transition-all transform hover:scale-105 active:scale-100"
                        >
                            Confirm Payment
                        </button>

                        <p className="text-center text-brand-muted text-sm mt-4">
                            Scan to pay with any UPI app
                        </p>
                    </>
                )}
            </div>
        </div>
    );
};

export default PaymentModal;