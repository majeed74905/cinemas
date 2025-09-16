import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { Movie, MovieDetails } from '../types';
import { getMoviesByListType, addMovies, getMovieByTitle, addMovieDetails } from './dbService';
import { mockNowShowing, mockComingSoon, getMockMovieDetails } from './mockData';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Creates a user-friendly error message from a Gemini API error.
 * @param error - The error object caught from the API call.
 * @param context - A string describing the operation that failed (e.g., "fetch movie lists").
 * @returns A new Error object with a helpful message.
 */
const handleGeminiError = (error: any, context: string): Error => {
    console.error(`Error during '${context}':`, error);
    const errorMessage = String(error).toLowerCase();

    // Most specific errors first
    if (errorMessage.includes('api key not valid')) {
        return new Error('The AI service API key is invalid. Please ensure it is configured correctly in your environment.');
    }
    if (errorMessage.includes('429') || errorMessage.includes('resource_exhausted')) {
      return new Error('Too many requests! The AI is a bit overwhelmed. Please try again in a moment.');
    }
    if (errorMessage.includes('500') || errorMessage.includes('rpc failed')) {
        return new Error('The AI service is currently unavailable. Please try again later.');
    }
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return new Error('You appear to be offline. Please check your internet connection.');
    }
    if (errorMessage.includes('prompt was blocked')) {
        return new Error('The request was blocked due to safety settings. Please modify the input.');
    }
    
    // Default error
    return new Error(`Failed to ${context}. An unknown error occurred. Please try reloading the page.`);
};

/**
 * A wrapper for the Gemini API call that includes retry logic with exponential backoff.
 * This helps handle transient errors like rate limiting (429).
 * @param params - The parameters for the generateContent call.
 * @param retries - The number of retries to attempt.
 * @param delay - The initial delay between retries in milliseconds.
 * @returns The response from the API.
 */
const generateContentWithRetry = async (
  params: any,
  retries = 3, 
  delay = 1000
): Promise<GenerateContentResponse> => {
  try {
    const response = await ai.models.generateContent(params);
    return response;
  } catch (error: any) {
    const errorMessage = String(error).toLowerCase();
    // Check for rate limit / resource exhausted errors
    if ((errorMessage.includes('429') || errorMessage.includes('resource_exhausted')) && retries > 0) {
      console.warn(`API rate limit hit. Retrying in ${delay}ms... (${retries} retries left)`);
      await new Promise(res => setTimeout(res, delay));
      // Exponential backoff: double the delay for the next retry
      return generateContentWithRetry(params, retries - 1, delay * 2);
    }
    // If it's not a recoverable error or retries are exhausted, throw the original error
    throw error;
  }
};


const movieSchema = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.STRING, description: 'A unique slug-like ID for the movie, e.g., the-matrix-1999' },
    title: { type: Type.STRING },
    year: { type: Type.INTEGER },
    genre: { type: Type.STRING, description: 'Primary genre of the movie' },
    rating: { type: Type.STRING, description: 'e.g., PG-13, R, G' },
  },
  required: ['id', 'title', 'year', 'genre', 'rating'],
};

const movieDetailsSchema = {
    type: Type.OBJECT,
    properties: {
        id: { type: Type.STRING, description: 'A unique slug-like ID for the movie, e.g., the-matrix-1999' },
        title: { type: Type.STRING },
        year: { type: Type.INTEGER },
        genre: { type: Type.STRING, description: 'Primary genre of the movie' },
        rating: { type: Type.STRING, description: 'e.g., PG-13, R, G' },
        synopsis: { type: Type.STRING, description: 'A 2-3 sentence synopsis of the movie.' },
        cast: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'List of main actors.' },
        director: { type: Type.STRING },
        duration: { type: Type.STRING, description: 'Movie duration in hours and minutes, e.g., 2h 16m' },
        trailerUrl: { type: Type.STRING, description: 'A fictional but valid-looking YouTube embed URL for the movie trailer, e.g., https://www.youtube.com/embed/dQw4w9WgXcQ' },
        showtimesByTheater: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    theater: {
                        type: Type.OBJECT,
                        properties: {
                            name: { type: Type.STRING, description: 'Name of the theater, e.g., "Sathyam Cinemas"' },
                            location: { type: Type.STRING, description: 'e.g., "Chennai, TN"' }
                        },
                        required: ['name', 'location']
                    },
                    showtimes: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                time: { type: Type.STRING, description: 'Showtime in HH:MM AM/PM format, e.g., "07:30 PM"' },
                                format: { type: Type.STRING, description: 'e.g., "Standard", "IMAX", "Dolby Cinema"' }
                            },
                            required: ['time', 'format']
                        }
                    }
                },
                required: ['theater', 'showtimes']
            }
        }
    },
    required: ['id', 'title', 'year', 'genre', 'rating', 'synopsis', 'cast', 'director', 'duration', 'trailerUrl', 'showtimesByTheater']
};

/**
 * Fetches a single list of movies (e.g., "Now Showing") from the Gemini API.
 * This is a helper function to break down large requests.
 */
const _fetchSingleMovieListFromAPI = async (listName: 'Now Showing' | 'Coming Soon'): Promise<Movie[]> => {
  const prompt = `Generate a list of 8 fictional but realistic-sounding Tamil movies from South India for a "${listName}" list. Include a mix of popular genres like Action, Romance, Comedy, and Drama. For EACH movie, provide its id, title, year, genre, and rating. Respond with a JSON object containing a single key "movies" which is an array of these movie objects.`;
  
  try {
    console.info(`[API] Fetching movie list: ${listName}`);
    const response = await generateContentWithRetry({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            movies: {
              type: Type.ARRAY,
              items: movieSchema
            }
          },
          required: ['movies']
        }
      },
    });

    const jsonText = response.text;
    const data: { movies: Movie[] } = JSON.parse(jsonText);
    return data.movies;
  } catch (error) {
    console.error(`Error fetching "${listName}" list component from API:`, error);
    throw error;
  }
};


export const fetchMovieLists = async (): Promise<{ nowShowing: Movie[], comingSoon: Movie[] }> => {
  // 1. Try to fetch from DB first. This is fast and works offline.
  try {
    const [nowShowingFromDB, comingSoonFromDB] = await Promise.all([
      getMoviesByListType('nowShowing'),
      getMoviesByListType('comingSoon')
    ]);

    if (nowShowingFromDB.length > 0 && comingSoonFromDB.length > 0) {
      console.info('[DB] Cache hit for movie lists.');
      return { nowShowing: nowShowingFromDB, comingSoon: comingSoonFromDB };
    }
  } catch (dbError) {
    console.warn('[DB] Could not read from IndexedDB, proceeding to API fetch.', dbError);
  }

  // 2. If DB is empty or fails, fetch from API.
  console.info('[API] Cache miss for movie lists. Fetching from API.');
  try {
    const [nowShowing, comingSoon] = await Promise.all([
      _fetchSingleMovieListFromAPI('Now Showing'),
      _fetchSingleMovieListFromAPI('Coming Soon')
    ]);

    // 3. Save the fresh data to IndexedDB for next time.
    const nowShowingWithListType = nowShowing.map(m => ({ ...m, listType: 'nowShowing' as const }));
    const comingSoonWithListType = comingSoon.map(m => ({ ...m, listType: 'comingSoon' as const }));
    
    await addMovies([...nowShowingWithListType, ...comingSoonWithListType]);

    return { nowShowing, comingSoon };
  } catch (apiError: any) {
    const handledError = handleGeminiError(apiError, 'fetch movie lists');
    // Check for the specific API key error to provide a fallback.
    if (handledError.message.includes('API key is invalid')) {
        console.warn(`[MOCK_DATA] ${handledError.message} Falling back to mock data. Please configure your API key for full functionality.`);
        // Return mock data, but DON'T save to DB.
        // This ensures the app tries the API again on next load if the key is fixed.
        return { nowShowing: mockNowShowing, comingSoon: mockComingSoon };
    }
    // For all other errors, re-throw them to be displayed on the UI.
    throw handledError;
  }
};

export const fetchMovieDetails = async (movieTitle: string): Promise<MovieDetails> => {
    // 1. Try to fetch from IndexedDB first
    try {
        const movieFromDB = await getMovieByTitle(movieTitle);
        // Check if we have the full details (synopsis is a good indicator)
        if (movieFromDB && movieFromDB.synopsis) {
            console.info(`[DB] Cache hit for movie details: ${movieTitle}`);
            return movieFromDB;
        }
    } catch (dbError) {
        console.warn("[DB] Could not read from IndexedDB, proceeding to API fetch.", dbError);
    }

    // 2. If not in DB or details are missing, fetch from API
    console.info(`[API] Cache miss for ${movieTitle}. Fetching details from API.`);
    try {
        const prompt = `Generate detailed information for a fictional Tamil movie titled "${movieTitle}". Create a compelling synopsis, a list of popular fictional Tamil actors as cast members, a fictional director known for Tamil cinema, a plausible duration, and a fictional YouTube embed URL for its trailer. Also, generate a list of 3-4 fictional movie theaters in a major South Indian city like Chennai or Madurai with a realistic set of showtimes for today.`;
        const response = await generateContentWithRetry({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: movieDetailsSchema
            },
        });

        const jsonText = response.text;
        const movieDetails: MovieDetails = JSON.parse(jsonText);

        // 3. Save the fresh details back to IndexedDB
        await addMovieDetails(movieDetails);

        return movieDetails;
    } catch (apiError: any) {
        const handledError = handleGeminiError(apiError, `fetch details for "${movieTitle}"`);
        if (handledError.message.includes('API key is invalid')) {
            console.warn(`[MOCK_DATA] ${handledError.message} Falling back to mock data for "${movieTitle}".`);
            const mockDetails = getMockMovieDetails(movieTitle);
            if (mockDetails) {
                // DON'T save mock details to DB.
                return mockDetails;
            }
            // If we don't even have mock data for this title, we have to throw an error.
            throw new Error(`Could not fetch details for "${movieTitle}". The movie was not found in our fallback data.`);
        }
        // For all other errors, re-throw them.
        throw handledError;
    }
};
