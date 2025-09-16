import React, { useState, useCallback, useEffect } from 'react';
import { SeatStatus } from '../types';

interface SeatProps {
  status: SeatStatus;
  onClick: () => void;
}

const Seat: React.FC<SeatProps> = ({ status, onClick }) => {
  const getSeatClasses = () => {
    switch (status) {
      case SeatStatus.Available:
        return 'bg-gray-600 hover:bg-green-500 cursor-pointer';
      case SeatStatus.Selected:
        return 'bg-brand-primary cursor-pointer';
      case SeatStatus.Booked:
        return 'bg-gray-800 cursor-not-allowed';
      default:
        return '';
    }
  };

  return (
    <div
      onClick={status === SeatStatus.Available || status === SeatStatus.Selected ? onClick : undefined}
      className={`w-6 h-6 md:w-8 md:h-8 rounded-t-md transition-colors ${getSeatClasses()}`}
      aria-label={`Seat status: ${SeatStatus[status]}`}
    />
  );
};

const SEAT_LAYOUT = {
  rows: 8,
  cols: 12,
  gaps: [3, 8],
  booked: [[1, 2], [1, 3], [2, 5], [2, 6], [4, 1], [4, 10], [5, 5], [6, 6], [7, 8]],
};

interface SeatSelectorProps {
    onProceed: (details: { seatCount: number; totalCost: number; }) => void;
}

const SeatSelector: React.FC<SeatSelectorProps> = ({ onProceed }) => {
  const [seatMap, setSeatMap] = useState<SeatStatus[][]>(() => {
    const initialMap = Array(SEAT_LAYOUT.rows)
      .fill(0)
      .map(() => Array(SEAT_LAYOUT.cols).fill(SeatStatus.Available));
    SEAT_LAYOUT.booked.forEach(([r, c]) => {
      initialMap[r][c] = SeatStatus.Booked;
    });
    return initialMap;
  });

  const [selectedSeats, setSelectedSeats] = useState<[number, number][]>([]);
  
  const handleSeatClick = useCallback((rowIndex: number, colIndex: number) => {
    const status = seatMap[rowIndex][colIndex];
    if (status === SeatStatus.Booked) return;

    const newSeatMap = [...seatMap.map(row => [...row])];
    const seatId: [number, number] = [rowIndex, colIndex];

    if (status === SeatStatus.Available) {
      newSeatMap[rowIndex][colIndex] = SeatStatus.Selected;
      setSelectedSeats(prev => [...prev, seatId]);
    } else {
      newSeatMap[rowIndex][colIndex] = SeatStatus.Available;
      setSelectedSeats(prev => prev.filter(s => s[0] !== rowIndex || s[1] !== colIndex));
    }
    setSeatMap(newSeatMap);
  }, [seatMap]);
  
  const ticketPrice = 250;
  const totalCost = selectedSeats.length * ticketPrice;

  const handleProceedClick = () => {
    if (selectedSeats.length === 0) return;
    onProceed({
      seatCount: selectedSeats.length,
      totalCost,
    });
  };

  return (
    <div className="flex flex-col items-center">
      <div className="w-full max-w-xl bg-black py-2 mb-8">
          <div className="h-1 bg-white" style={{boxShadow: '0px 0px 20px 2px #fff'}}></div>
          <p className="text-center text-white text-sm mt-2 tracking-widest">SCREEN</p>
      </div>

      <div className="flex flex-col gap-2">
        {seatMap.map((row, rowIndex) => (
          <div key={rowIndex} className="flex gap-2 items-center">
             <span className="text-brand-muted w-4 text-center select-none">{String.fromCharCode(65 + rowIndex)}</span>
            <div className="flex gap-2">
            {row.map((status, colIndex) => (
              <React.Fragment key={colIndex}>
                {SEAT_LAYOUT.gaps.includes(colIndex) && <div className="w-6 md:w-8" />}
                <Seat status={status} onClick={() => handleSeatClick(rowIndex, colIndex)} />
              </React.Fragment>
            ))}
            </div>
          </div>
        ))}
      </div>
      
      <div className="flex justify-center gap-6 mt-8">
        <div className="flex items-center gap-2"><div className="w-5 h-5 rounded-t-md bg-gray-600"></div><span className="text-sm">Available</span></div>
        <div className="flex items-center gap-2"><div className="w-5 h-5 rounded-t-md bg-brand-primary"></div><span className="text-sm">Selected</span></div>
        <div className="flex items-center gap-2"><div className="w-5 h-5 rounded-t-md bg-gray-800"></div><span className="text-sm">Booked</span></div>
      </div>

      {selectedSeats.length > 0 && (
        <div className="mt-8 p-6 bg-gray-900/50 rounded-lg w-full max-w-lg text-center space-y-4 animate-fade-in">
            <div>
                 <p className="text-lg">
                    You have selected <span className="font-bold text-brand-primary">{selectedSeats.length}</span> seat(s).
                </p>

                <div className="text-left max-w-xs mx-auto space-y-1 mt-4">
                     <div className="flex justify-between border-t border-brand-muted/30 pt-2 mt-2">
                        <span className="text-2xl font-bold">Total:</span> 
                        <span className="text-2xl font-bold">₹{totalCost.toFixed(2)}</span>
                    </div>
                </div>
            </div>
            
            <button 
                onClick={handleProceedClick}
                className="mt-4 w-full bg-brand-primary text-white font-bold py-3 px-4 rounded-lg hover:bg-red-700 transition-all transform hover:scale-105 active:scale-100">
                Proceed to Payment
            </button>
        </div>
      )}
    </div>
  );
};

export default SeatSelector;
