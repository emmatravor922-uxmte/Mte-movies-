import { Play, Info, Share2, Smartphone } from 'lucide-react';
import { motion } from 'motion/react';

interface HeroProps {
  onInstall: () => void;
  onShare: () => void;
  canInstall: boolean;
}

export default function Hero({ onInstall, onShare, canInstall }: HeroProps) {
  return (
    <div className="relative h-[60vh] rounded-3xl overflow-hidden group">
      <img
        src="https://picsum.photos/seed/action-movie/1920/1080"
        alt="Hero Movie"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
        referrerPolicy="no-referrer"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-brand-bg via-brand-bg/40 to-transparent" />
      
      <div className="absolute bottom-0 left-0 p-8 md:p-12 w-full md:w-2/3 space-y-6">
        <motion.div
           initial={{ opacity: 0, x: -20 }}
           animate={{ opacity: 1, x: 0 }}
           className="flex gap-2 text-brand-primary font-bold text-sm tracking-widest uppercase"
        >
          <span>Trending Now</span>
          <span>•</span>
          <span>VJ Junior Special</span>
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-5xl md:text-7xl font-display uppercase leading-none tracking-tighter"
        >
          THE ULTIMATE <br /> <span className="text-brand-primary">TRANSLATION</span>
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-gray-400 text-lg max-w-xl"
        >
          Experience your favorite movies like never before. Translated and voiced over by the best VJs in Uganda. High quality, low cost.
        </motion.p>
        
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex flex-wrap gap-4"
        >
          <button className="btn-primary flex items-center gap-2 !py-3 !px-8">
            <Play fill="currentColor" size={20} />
            <span>Watch Feature</span>
          </button>
          {canInstall && (
            <button 
              onClick={onInstall}
              className="bg-brand-primary/10 border border-brand-primary/30 text-brand-primary hover:bg-brand-primary hover:text-white px-8 py-3 rounded-xl font-bold uppercase tracking-wider transition-all flex items-center gap-2 shadow-lg shadow-brand-primary/10 animate-pulse hover:animate-none"
            >
              <Smartphone size={20} />
              <span>Install App</span>
            </button>
          )}
          <button 
            onClick={onShare}
            className="btn-secondary flex items-center gap-2 !py-3 !px-8 hover:border-green-500/50 hover:text-green-500"
          >
            <Share2 size={20} />
            <span>Invite Friend</span>
          </button>
          <button className="btn-secondary flex items-center gap-2 !py-3 !px-8">
            <Info size={20} />
            <span>More Info</span>
          </button>
        </motion.div>
      </div>
    </div>
  );
}
