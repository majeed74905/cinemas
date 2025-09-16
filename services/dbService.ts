import { Movie, MovieDetails } from '../types';

const DB_NAME = 'BMSCinemasDB';
const DB_VERSION = 1;
const MOVIE_STORE = 'movies';

let db: IDBDatabase;

/**
 * Initializes the IndexedDB database and creates the necessary object stores.
 */
export const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    if (db) {
      return resolve(db);
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const dbInstance = (event.target as IDBOpenDBRequest).result;
      if (!dbInstance.objectStoreNames.contains(MOVIE_STORE)) {
        const store = dbInstance.createObjectStore(MOVIE_STORE, { keyPath: 'id' });
        store.createIndex('listType', 'listType', { unique: false });
        store.createIndex('title', 'title', { unique: false });
      }
    };

    request.onsuccess = (event) => {
      db = (event.target as IDBOpenDBRequest).result;
      console.log('[DB] Database initialized successfully.');
      resolve(db);
    };

    request.onerror = (event) => {
      console.error('[DB] Error initializing database:', (event.target as IDBOpenDBRequest).error);
      reject((event.target as IDBOpenDBRequest).error);
    };
  });
};

/**
 * Adds or updates an array of movies in the database.
 * @param movies - The array of movies to add/update.
 */
export const addMovies = (movies: Movie[]): Promise<void> => {
  return new Promise(async (resolve, reject) => {
    if (!db) await initDB();
    const transaction = db.transaction(MOVIE_STORE, 'readwrite');
    const store = transaction.objectStore(MOVIE_STORE);
    
    movies.forEach(movie => {
      store.put(movie);
    });

    transaction.oncomplete = () => {
      console.log(`[DB] Successfully added/updated ${movies.length} movies.`);
      resolve();
    };
    
    transaction.onerror = (event) => {
      console.error('[DB] Error adding movies:', (event.target as IDBTransaction).error);
      reject((event.target as IDBTransaction).error);
    };
  });
};

/**
 * Retrieves movies from the database based on their list type ('nowShowing' or 'comingSoon').
 * @param listType - The type of movie list to retrieve.
 */
export const getMoviesByListType = (listType: 'nowShowing' | 'comingSoon'): Promise<Movie[]> => {
  return new Promise(async (resolve, reject) => {
    if (!db) await initDB();
    const transaction = db.transaction(MOVIE_STORE, 'readonly');
    const store = transaction.objectStore(MOVIE_STORE);
    const index = store.index('listType');
    const request = index.getAll(listType);

    request.onsuccess = (event) => {
      const result = (event.target as IDBRequest).result;
      console.log(`[DB] Fetched ${result.length} movies for list type: ${listType}`);
      resolve(result);
    };

    request.onerror = (event) => {
      console.error(`[DB] Error fetching movies for list type ${listType}:`, (event.target as IDBRequest).error);
      reject((event.target as IDBRequest).error);
    };
  });
};

/**
 * Adds or updates detailed movie information.
 * @param movieDetails - The full movie details object.
 */
export const addMovieDetails = (movieDetails: MovieDetails): Promise<void> => {
    return addMovies([movieDetails]); // Reuses the addMovies function
};

/**
 * Retrieves a single movie's details by its title.
 * @param title - The title of the movie to retrieve.
 */
export const getMovieByTitle = (title: string): Promise<MovieDetails | undefined> => {
  return new Promise(async (resolve, reject) => {
    if (!db) await initDB();
    const transaction = db.transaction(MOVIE_STORE, 'readonly');
    const store = transaction.objectStore(MOVIE_STORE);
    const index = store.index('title');
    const request = index.get(title);

    request.onsuccess = (event) => {
      const movie = (event.target as IDBRequest).result;
      if (movie) {
        console.log(`[DB] Found movie by title: ${title}`);
        resolve(movie as MovieDetails);
      } else {
        console.log(`[DB] Movie not found by title: ${title}`);
        resolve(undefined);
      }
    };

    request.onerror = (event) => {
      console.error(`[DB] Error fetching movie by title ${title}:`, (event.target as IDBRequest).error);
      reject((event.target as IDBRequest).error);
    };
  });
};
