import React, { useState, useEffect } from 'react';
import { Booking } from '../types';
import { XIcon, CheckCircleIcon } from './Icons';
import Spinner from './Spinner';

declare global {
  interface Window {
    jspdf: any;
    QRCode: any;
  }
}

interface BookingConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: Booking | null;
}

/**
 * Generates a QR code data URL using the qrcode.js library.
 * It works by creating a temporary, hidden DOM element, rendering the QR code into it,
 * and then extracting the image data as a base64 string.
 * @param data The string data to encode in the QR code.
 * @returns A promise that resolves with the data URL of the QR code.
 */
const generateQrCodeDataUrl = (data: string): Promise<string> => {
  const container = document.createElement("div");
  // Hide the element from view
  container.style.position = "absolute";
  container.style.top = "-9999px";
  container.style.left = "-9999px";
  document.body.appendChild(container);

  // FIX: Explicitly type the Promise to resolve with a string.
  return new Promise<string>((resolve, reject) => {
    try {
      // Use the qrcode.js constructor API
      new window.QRCode(container, {
        text: data,
        width: 256,
        height: 256,
      });

      // The library renders with a short timeout, so we wait for it.
      setTimeout(() => {
        const canvas = container.querySelector('canvas');
        if (canvas) {
          resolve(canvas.toDataURL());
          return;
        }
        const img = container.querySelector('img');
        if (img?.src) {
          resolve(img.src);
          return;
        }
        reject(new Error("QR Code generation failed. Could not find canvas or image."));
      }, 100);
    } catch (error) {
      reject(error);
    }
  }).finally(() => {
    // Ensure the temporary element is always removed
    document.body.removeChild(container);
  });
};


const BookingConfirmationModal: React.FC<BookingConfirmationModalProps> = ({ isOpen, onClose, booking }) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [emailStatus, setEmailStatus] = useState<'idle' | 'sending' | 'sent'>('idle');

  useEffect(() => {
    if (isOpen && booking) {
        setEmailStatus('sending');
        const timer = setTimeout(() => {
            setEmailStatus('sent');
        }, 2500);
        return () => clearTimeout(timer);
    } else {
        setEmailStatus('idle');
    }
  }, [isOpen, booking]);

  const toBase64 = (url: string): Promise<string> =>
    fetch(url)
      .then(response => response.blob())
      .then(blob => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      }));

  const handleDownloadTicket = async () => {
    if (!booking) return;
    setIsDownloading(true);
    try {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF();

      // QR Code
      const qrData = JSON.stringify({
        bookingId: booking.id,
        movie: booking.movieTitle,
        theater: booking.theater,
        showtime: booking.showtime,
      });
      const qrCodeDataUrl = await generateQrCodeDataUrl(qrData);
      
      // Poster Image
      const posterBase64 = await toBase64(booking.posterUrl);

      // --- PDF Design ---
      // Background
      doc.setFillColor(10, 12, 16); // brand-bg
      doc.rect(0, 0, 210, 297, 'F');
      
      // Title
      doc.setFontSize(22);
      doc.setTextColor(229, 9, 20); // brand-primary
      doc.text("BMS Cinemas E-Ticket", 105, 20, { align: 'center' });

      // Poster
      doc.addImage(posterBase64, 'JPEG', 20, 35, 60, 90);

      // Details
      doc.setFontSize(14);
      doc.setTextColor(245, 245, 241); // brand-secondary
      doc.text(booking.movieTitle, 90, 45);
      
      doc.setFontSize(11);
      doc.setTextColor(160, 160, 160); // brand-muted
      doc.text(booking.theater, 90, 55);
      doc.text(booking.showtime, 90, 62);
      doc.text(`${booking.seatCount} Ticket(s)`, 90, 69);
      doc.text(`Booked on: ${new Date(booking.bookingDate).toLocaleDateString()}`, 90, 76);
      
      doc.setFontSize(12);
      doc.setTextColor(245, 245, 241);
      doc.text(`Total Paid: ₹${booking.totalCost.toFixed(2)}`, 90, 95);

      // QR Code
      doc.addImage(qrCodeDataUrl, 'PNG', 75, 140, 60, 60);
      doc.setFontSize(10);
      doc.setTextColor(160, 160, 160);
      doc.text("Scan at the cinema entrance", 105, 210, { align: 'center'});

      // Footer
      doc.setLineHeightFactor(1.5);
      doc.setFontSize(8);
      doc.text(`Booking ID: ${booking.id}`, 105, 270, { align: 'center'});
      doc.text(`Enjoy the show!`, 105, 275, { align: 'center'});
      
      doc.save(`BMS-Ticket-${booking.movieTitle.replace(/\s/g, '_')}.pdf`);

    } catch (error) {
      console.error("Failed to generate PDF:", error);
      alert("Sorry, there was an error downloading your ticket. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  if (!isOpen || !booking) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 animate-fade-in" role="dialog" aria-modal="true">
      <div className="bg-brand-surface rounded-lg shadow-2xl w-full max-w-md p-8 relative animate-slide-in-up">
        {isDownloading ? (
          <div className="h-64">
            <Spinner message="Generating your ticket..." />
          </div>
        ) : (
          <>
            <button onClick={onClose} className="absolute top-4 right-4 text-brand-muted hover:text-white transition-colors" aria-label="Close confirmation">
              <XIcon className="w-6 h-6" />
            </button>
            <div className="text-center">
              <h2 className="text-3xl font-bold text-white">Booking Confirmed!</h2>
              <p className="text-green-400 mt-2">Your tickets are ready. Enjoy the show!</p>
            </div>
            <div className="mt-6 p-4 bg-brand-bg rounded-lg space-y-3">
              <p className="text-lg font-bold text-white">{booking.movieTitle}</p>
              <div>
                <p className="font-semibold text-brand-secondary">{booking.theater}</p>
                <p className="text-sm text-brand-muted">{booking.showtime}</p>
              </div>
              <div>
                <p className="font-semibold text-brand-secondary">{booking.seatCount} Ticket(s)</p>
                <p className="text-sm text-brand-muted">Total: ₹{booking.totalCost.toFixed(2)}</p>
              </div>
            </div>
            <div className="mt-4 h-8 flex items-center justify-center">
                {emailStatus === 'sending' && (
                    <div className="flex items-center gap-2 text-brand-muted animate-pulse">
                         <div className="w-4 h-4 border-2 border-brand-muted border-t-transparent rounded-full animate-spin"></div>
                        <span>Sending ticket to {booking.userEmail}...</span>
                    </div>
                )}
                {emailStatus === 'sent' && (
                    <div className="flex flex-col items-center">
                        <div className="flex items-center gap-2 text-green-400 animate-fade-in">
                            <CheckCircleIcon className="w-5 h-5" />
                            <span>Ticket sent to {booking.userEmail}</span>
                        </div>
                         <p className="text-xs text-brand-muted/70 mt-1">(This is a simulated email for demonstration.)</p>
                    </div>
                )}
            </div>
            <div className="mt-4 flex flex-col gap-4">
              <button
                onClick={handleDownloadTicket}
                className="w-full bg-brand-primary text-white font-bold py-3 px-4 rounded-lg hover:bg-red-700 transition-all transform hover:scale-105 active:scale-100"
              >
                Download Your Ticket (PDF)
              </button>
              <button
                onClick={onClose}
                className="w-full bg-brand-muted/20 text-brand-secondary font-bold py-3 px-4 rounded-lg hover:bg-brand-muted/40 transition-colors"
              >
                Back to Home
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default BookingConfirmationModal;
