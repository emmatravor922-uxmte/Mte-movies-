import React, { useState, useEffect } from 'react';
import { getAllDownloadedIds, getMovieBlob, deleteMovieBlob } from '../lib/db.ts';
import { db } from '../lib/firebase.ts';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { Movie } from '../types.ts';
import { Play, Trash2, DownloadCloud, PlayCircle, X, Save } from 'lucide-react';
import { User } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';

export default function DownloadsList({ user }: { user: User | null }) {
  const [downloadedMovies, setDownloadedMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [playingMovie, setPlayingMovie] = useState<{ url: string; title: string } | null>(null);

  useEffect(() => {
    loadDownloads();
  }, []);

  const loadDownloads = async () => {
    setLoading(true);
    const ids = await getAllDownloadedIds();
    if (ids.length === 0) {
      setDownloadedMovies([]);
      setLoading(false);
      return;
    }

    // Fetch movie details from Firestore for these IDs
    const moviesRef = collection(db, 'movies');
    // Using simple loop since where 'in' has limits
    const movieData: Movie[] = [];
    for (const id of ids) {
       const q = query(moviesRef, where('__name__', '==', id));
       const snapshot = await getDocs(q);
       if (!snapshot.empty) {
         movieData.push({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as Movie);
       }
    }
    setDownloadedMovies(movieData);
    setLoading(false);
  };

  const handlePlay = async (movie: Movie) => {
    const blob = await getMovieBlob(movie.id);
    if (blob) {
      const url = URL.createObjectURL(blob);
      setPlayingMovie({ url, title: movie.title });
    }
  };

  const handleSaveToDevice = async (movie: Movie) => {
    const blob = await getMovieBlob(movie.id);
    if (blob) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${movie.title} - VJ ${movie.vj || 'Special'}.mp4`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 100);
      alert("Movie saved to your phone's Downloads folder! 🍿🎬");
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this download?')) {
      await deleteMovieBlob(id);
      loadDownloads();
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-24 bg-white/5 rounded-2xl animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <DownloadCloud className="text-brand-primary" size={32} />
        <div>
          <h2 className="text-3xl font-display uppercase tracking-tight">Your Downloads</h2>
          <p className="text-gray-500 text-sm">Offline access to your purchased movies</p>
        </div>
      </div>

      {downloadedMovies.length === 0 ? (
        <div className="text-center py-20 bg-white/5 rounded-3xl border border-dashed border-white/10">
          <p className="text-gray-400">You haven't downloaded any movies yet.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {downloadedMovies.map((movie) => (
            <motion.div 
              key={movie.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-4 glass-card p-4 group"
            >
              <div className="w-16 h-24 rounded-lg overflow-hidden shrink-0">
                <img src={movie.thumbnailUrl} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              
              <div className="flex-1 min-w-0">
                <h3 className="font-bold truncate">{movie.title}</h3>
                <p className="text-gray-500 text-sm">{movie.vj} • {movie.category}</p>
              </div>

              <div className="flex items-center gap-2">
                <button 
                  onClick={() => handleSaveToDevice(movie)}
                  title="Save to Phone Gallery/Files"
                  className="w-10 h-10 bg-white/5 hover:bg-brand-primary/20 hover:text-brand-primary rounded-full flex items-center justify-center text-gray-400 transition-all"
                >
                  <Save size={20} />
                </button>
                <button 
                  onClick={() => handlePlay(movie)}
                  className="w-10 h-10 bg-brand-primary rounded-full flex items-center justify-center text-white hover:scale-110 transition-transform"
                >
                  <Play fill="currentColor" size={20} />
                </button>
                <button 
                  onClick={() => handleDelete(movie.id)}
                  className="w-10 h-10 bg-white/5 hover:bg-red-500/20 hover:text-red-500 rounded-full flex items-center justify-center text-gray-500 transition-all"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Video Player Modal */}
      <AnimatePresence>
        {playingMovie && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-black/95 flex flex-col p-4"
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-display uppercase tracking-tight">{playingMovie.title}</h2>
              <button 
                onClick={() => {
                  URL.revokeObjectURL(playingMovie.url);
                  setPlayingMovie(null);
                }}
                className="btn-secondary !p-2"
              >
                <X size={24} />
              </button>
            </div>
            <div className="flex-1 relative rounded-2xl overflow-hidden bg-black ring-1 ring-white/10">
              <video 
                src={playingMovie.url} 
                controls 
                autoPlay 
                className="absolute inset-0 w-full h-full object-contain"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
