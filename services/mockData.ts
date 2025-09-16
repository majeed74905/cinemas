import { Movie, MovieDetails, TheaterShowtimes } from '../types';

export const mockNowShowing: Movie[] = [
    { id: 'kaavalan-2024', title: 'Kaavalan', year: 2024, genre: 'Action', rating: 'UA' },
    { id: 'thenmozhi-2024', title: 'Thenmozhi', year: 2024, genre: 'Romance', rating: 'U' },
    { id: 'namma-veetu-pillai-2024', title: 'Namma Veetu Pillai', year: 2024, genre: 'Family', rating: 'U' },
    { id: 'asuran-returns-2024', title: 'Asuran Returns', year: 2024, genre: 'Drama', rating: 'A' },
];

export const mockComingSoon: Movie[] = [
    { id: 'chennai-express-2-2025', title: 'Chennai Express 2', year: 2025, genre: 'Action Comedy', rating: 'UA' },
    { id: 'anbe-sivam-reloaded-2025', title: 'Anbe Sivam: Reloaded', year: 2025, genre: 'Drama', rating: 'U' },
    { id: 'cyber-yugam-2025', title: 'Cyber Yugam', year: 2025, genre: 'Sci-Fi', rating: 'UA' },
    { id: 'madurai-nights-2025', title: 'Madurai Nights', year: 2025, genre: 'Thriller', rating: 'A' },
];

const mockShowtimes: TheaterShowtimes[] = [
    {
      theater: { name: 'Sathyam Cinemas', location: 'Chennai, TN' },
      showtimes: [
        { time: '10:00 AM', format: 'Dolby Atmos' },
        { time: '01:30 PM', format: 'Standard' },
        { time: '06:00 PM', format: 'IMAX' },
        { time: '09:45 PM', format: 'Dolby Atmos' },
      ],
    },
    {
      theater: { name: 'PVR Cinemas', location: 'Chennai, TN' },
      showtimes: [
        { time: '11:15 AM', format: 'Standard' },
        { time: '02:45 PM', format: 'Standard' },
        { time: '07:15 PM', format: '4DX' },
      ],
    },
];

const mockMovieDetailsData: { [title: string]: MovieDetails } = {
    'Kaavalan': {
        id: 'kaavalan-2024', title: 'Kaavalan', year: 2024, genre: 'Action', rating: 'UA',
        synopsis: 'A former intelligence officer is forced back into the field when a new threat emerges, targeting his family and his past.',
        cast: ['Vijay', 'Samantha', 'Prakash Raj'],
        director: 'A.R. Murugadoss',
        duration: '2h 45m',
        trailerUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        showtimesByTheater: mockShowtimes,
    },
    'Thenmozhi': {
        id: 'thenmozhi-2024', title: 'Thenmozhi', year: 2024, genre: 'Romance', rating: 'U',
        synopsis: 'Two childhood friends from a small village find their bond tested when they move to the city for college and their paths diverge.',
        cast: ['Sivakarthikeyan', 'Keerthy Suresh', 'Sathyaraj'],
        director: 'Gautham Vasudev Menon',
        duration: '2h 30m',
        trailerUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        showtimesByTheater: mockShowtimes,
    },
    'Namma Veetu Pillai': {
        id: 'namma-veetu-pillai-2024', title: 'Namma Veetu Pillai', year: 2024, genre: 'Family', rating: 'U',
        synopsis: "An elder brother must protect his sister and uphold his family's honor amidst village politics and a long-standing feud.",
        cast: ['Karthi', 'Aishwarya Rajesh', 'Soori'],
        director: 'Pandiraj',
        duration: '2h 35m',
        trailerUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        showtimesByTheater: mockShowtimes,
    },
    'Asuran Returns': {
        id: 'asuran-returns-2024', title: 'Asuran Returns', year: 2024, genre: 'Drama', rating: 'A',
        synopsis: 'Years after the events of Asuran, Chidambaram returns to his village, now a lawyer, to fight the same oppressive forces his father once did.',
        cast: ['Dhanush', 'Manju Warrier', 'Ken Karunas'],
        director: 'Vetrimaaran',
        duration: '2h 50m',
        trailerUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        showtimesByTheater: mockShowtimes,
    },
    'Chennai Express 2': {
        id: 'chennai-express-2-2025', title: 'Chennai Express 2', year: 2025, genre: 'Action Comedy', rating: 'UA',
        synopsis: 'The adventure continues as Rahul and Meenamma embark on a new chaotic journey, this time across international borders.',
        cast: ['Shah Rukh Khan', 'Deepika Padukone', 'Sathyaraj'],
        director: 'Rohit Shetty',
        duration: '2h 40m',
        trailerUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        showtimesByTheater: [],
    },
    'Anbe Sivam: Reloaded': {
        id: 'anbe-sivam-reloaded-2025', title: 'Anbe Sivam: Reloaded', year: 2025, genre: 'Drama', rating: 'U',
        synopsis: 'A spiritual successor to the original, this film explores the themes of humanism and compassion through the eyes of a new generation.',
        cast: ['Kamal Haasan', 'Vijay Sethupathi', 'Nithya Menen'],
        director: 'Sundar C.',
        duration: '3h 05m',
        trailerUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        showtimesByTheater: [],
    },
    'Cyber Yugam': {
        id: 'cyber-yugam-2025', title: 'Cyber Yugam', year: 2025, genre: 'Sci-Fi', rating: 'UA',
        synopsis: 'In a futuristic Chennai, a brilliant hacker uncovers a corporate conspiracy that threatens the very fabric of society and virtual reality.',
        cast: ['Suriya', 'Rakul Preet Singh', 'Anupam Kher'],
        director: 'Shankar',
        duration: '2h 55m',
        trailerUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        showtimesByTheater: [],
    },
     'Madurai Nights': {
        id: 'madurai-nights-2025', title: 'Madurai Nights', year: 2025, genre: 'Thriller', rating: 'A',
        synopsis: 'A gritty thriller about a police officer who has one night to solve a high-profile kidnapping in the city of Madurai.',
        cast: ['Vikram', 'Anjali', 'Samuthirakani'],
        director: 'Lokesh Kanagaraj',
        duration: '2h 20m',
        trailerUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        showtimesByTheater: [],
    },
};

export const getMockMovieDetails = (title: string): MovieDetails | undefined => {
    // Find a movie by title, case-insensitive, from the mock data
    const normalizedTitle = title.toLowerCase();
    const movieKey = Object.keys(mockMovieDetailsData).find(key => key.toLowerCase() === normalizedTitle);
    return movieKey ? mockMovieDetailsData[movieKey] : undefined;
};
