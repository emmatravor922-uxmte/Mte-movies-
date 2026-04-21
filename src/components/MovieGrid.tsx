import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase.ts';
import { collection, query, onSnapshot, orderBy, where } from 'firebase/firestore';
import { Movie, Order } from '../types.ts';
import { MovieCard } from './MovieCard.tsx';
import { User } from 'firebase/auth';

interface MovieGridProps {
  searchQuery: string;
  categoryFilter: string;
  vjFilter: string;
  user: User | null;
  isFreeUser: boolean;
}

export default function MovieGrid({ searchQuery, categoryFilter, vjFilter, user, isFreeUser }: MovieGridProps) {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [ownedMovieIds, setOwnedMovieIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'movies'), orderBy('createdAt', 'desc'));
    const unsubscribeMovies = onSnapshot(q, (snapshot) => {
      const movieData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Movie));
      setMovies(movieData);
      setLoading(false);
    });

    let unsubscribeOrders = () => {};
    if (user && !isFreeUser) {
      const oq = query(
        collection(db, 'orders'), 
        where('userId', '==', user.uid),
        where('status', '==', 'completed')
      );
      unsubscribeOrders = onSnapshot(oq, (snapshot) => {
        const ids = new Set(snapshot.docs.map(doc => (doc.data() as Order).movieId));
        setOwnedMovieIds(ids);
      });
    }

    return () => {
      unsubscribeMovies();
      unsubscribeOrders();
    };
  }, [user, isFreeUser]);

  const filteredMovies = movies.filter(movie => {
    const matchesSearch = movie.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         movie.vj.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         movie.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || movie.category === categoryFilter;
    const matchesVJ = vjFilter === 'All' || movie.vj === vjFilter;
    return matchesSearch && matchesCategory && matchesVJ;
  });

  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
        {[...Array(10)].map((_, i) => (
          <div key={i} className="aspect-[2/3] bg-white/5 rounded-2xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (filteredMovies.length === 0) {
    return (
      <div className="text-center py-20 bg-white/5 rounded-3xl border border-dashed border-white/10">
        <p className="text-gray-400 text-lg">No movies found. Try a different search or filter.</p>
        {!movies.length && <p className="text-sm text-gray-500 mt-2">Admins haven't uploaded any movies yet.</p>}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
      {filteredMovies.map((movie: Movie) => (
        <MovieCard 
          key={movie.id} 
          movie={movie} 
          user={user} 
          isFreeUser={isFreeUser} 
          isOwned={ownedMovieIds.has(movie.id)}
        />
      ))}
    </div>
  );
}
