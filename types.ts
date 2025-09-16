

export interface Movie {
  id: string;
  title: string;
  year: number;
  genre:string;
  rating: string;
  listType?: 'nowShowing' | 'comingSoon';
}

export interface Theater {
  name: string;
  location: string;
}

export interface Showtime {
  time: string;
  format: string;
}

export interface TheaterShowtimes {
  theater: Theater;
  showtimes: Showtime[];
}

export interface MovieDetails extends Movie {
  synopsis: string;
  cast: string[];
  director: string;
  duration: string;
  trailerUrl: string;
  showtimesByTheater: TheaterShowtimes[];
}

export enum SeatStatus {
  Available,
  Selected,
  Booked,
}

export interface User {
  name: string;
  email: string;
  phone: string;
  role: 'user' | 'admin';
}

export interface Booking {
  id: string;
  userEmail: string;
  movieTitle: string;
  posterUrl: string;
  theater: string;
  showtime: string;
  seatCount: number;
  totalCost: number;
  bookingDate: string;
  paymentMethod?: string;
  // FIX: Add optional discountCode property to Booking interface.
  discountCode?: string;
}

// FIX: Add missing Discount interface.
export interface Discount {
  code: string;
  percentage: number;
  isActive: boolean;
}