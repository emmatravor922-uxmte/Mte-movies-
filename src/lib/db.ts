import { openDB } from 'idb';

const DB_NAME = 'travor_movies_db';
const STORE_NAME = 'downloaded_movies';

export const initDB = async () => {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    },
  });
};

export const saveMovieBlob = async (movieId: string, blob: Blob) => {
  const db = await initDB();
  await db.put(STORE_NAME, blob, movieId);
};

export const getMovieBlob = async (movieId: string): Promise<Blob | undefined> => {
  const db = await initDB();
  return db.get(STORE_NAME, movieId);
};

export const deleteMovieBlob = async (movieId: string) => {
  const db = await initDB();
  await db.delete(STORE_NAME, movieId);
};

export const getAllDownloadedIds = async (): Promise<string[]> => {
  const db = await initDB();
  return db.getAllKeys(STORE_NAME) as Promise<string[]>;
};
