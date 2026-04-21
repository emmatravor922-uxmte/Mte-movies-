import React, { useState } from 'react';
import { Movie } from '../types.ts';
import { Play, Download, ShoppingCart } from 'lucide-react';
import { motion } from 'motion/react';
import PaymentModal from './PaymentModal.tsx';
import { User } from 'firebase/auth';

interface MovieCardProps {
  movie: Movie;
  user: User | null;
  isFreeUser: boolean;
  isOwned?: boolean;
}

export const MovieCard: React.FC<MovieCardProps> = ({ movie, user, isFreeUser, isOwned }) => {
  const [showPayment, setShowPayment] = useState(false);

  const canDownload = isFreeUser || isOwned;

  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="group relative flex flex-col gap-3"
    >
      <div className="relative aspect-[2/3] rounded-2xl overflow-hidden glass-card group-hover:border-brand-primary/50 transition-colors">
        <img
          src={movie.thumbnailUrl || `https://picsum.photos/seed/${movie.id}/400/600`}
          alt={movie.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        
        {/* Overlay */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
          <button 
            onClick={() => setShowPayment(true)}
            className="w-12 h-12 bg-brand-primary rounded-full flex items-center justify-center text-white shadow-xl hover:scale-110 transition-transform"
          >
            {canDownload ? <Download size={24} /> : <ShoppingCart size={24} />}
          </button>
        </div>

        {/* Badge */}
        <div className="absolute top-2 left-2 bg-brand-primary/90 backdrop-blur px-2 py-1 rounded text-[10px] font-bold uppercase tracking-tight">
          {movie.vj}
        </div>
      </div>

      <div className="flex flex-col">
        <h3 className="font-semibold text-sm line-clamp-1 group-hover:text-brand-primary transition-colors">{movie.title}</h3>
        <p className="text-gray-500 text-xs">{movie.category} • {movie.type === 'series' ? 'Series' : 'Movie'}</p>
      </div>

      {showPayment && (
        <PaymentModal 
          movie={movie} 
          user={user} 
          isFreeUser={isFreeUser} 
          onClose={() => setShowPayment(false)} 
        />
      )}
    </motion.div>
  );
}
