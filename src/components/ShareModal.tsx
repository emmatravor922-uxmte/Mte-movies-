import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Copy, Check, MessageCircle, Facebook, Twitter, Instagram, Video, Music } from 'lucide-react';

interface ShareModalProps {
  onClose: () => void;
}

export default function ShareModal({ onClose }: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  const shareUrl = window.location.origin;
  const shareText = "Check out Travor Movies! The best destination for VJ-translated movies with offline watching support. 🍿🎬";

  const platforms = [
    {
      name: 'WhatsApp',
      icon: <MessageCircle className="text-green-500" />,
      color: 'bg-green-500/10 hover:bg-green-500/20',
      action: () => {
        const url = `https://wa.me/?text=${encodeURIComponent(shareText + " " + shareUrl)}`;
        window.open(url, '_blank');
      }
    },
    {
      name: 'Facebook',
      icon: <Facebook className="text-blue-600" />,
      color: 'bg-blue-600/10 hover:bg-blue-600/20',
      action: () => {
        const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`;
        window.open(url, '_blank');
      }
    },
    {
      name: 'X (Twitter)',
      icon: <Twitter className="text-sky-500" />,
      color: 'bg-sky-500/10 hover:bg-sky-500/20',
      action: () => {
        const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
        window.open(url, '_blank');
      }
    },
    {
      name: 'Instagram',
      icon: <Instagram className="text-pink-500" />,
      color: 'bg-pink-500/10 hover:bg-pink-500/20',
      action: () => {
        alert("To share on Instagram:\n1. Copy the link below\n2. Open Instagram\n3. Paste in your Bio or Story! 📸");
        handleCopy();
      }
    },
    {
      name: 'TikTok',
      icon: <Music className="text-cyan-400" />,
      color: 'bg-cyan-400/10 hover:bg-cyan-400/20',
      action: () => {
        alert("To share on TikTok:\n1. Copy the link below\n2. Open TikTok\n3. Add to your bio or video description! 🎵");
        handleCopy();
      }
    }
  ];

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl + " " + shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/90 backdrop-blur-md"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative w-full max-w-sm glass-card p-8 space-y-6"
      >
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
        >
          <X size={24} />
        </button>

        <div className="text-center space-y-2">
          <h2 className="text-2xl font-display uppercase tracking-tight">Invite Friends</h2>
          <p className="text-gray-500 text-sm">Spread the word about Travor Movies</p>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {platforms.map((p) => (
            <button
              key={p.name}
              onClick={p.action}
              className={`flex flex-col items-center gap-2 p-4 rounded-2xl transition-all group ${p.color}`}
            >
              <div className="w-10 h-10 flex items-center justify-center transition-transform group-hover:scale-110">
                {p.icon}
              </div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400 group-hover:text-white">
                {p.name}
              </span>
            </button>
          ))}
        </div>

        <div className="space-y-3">
          <p className="text-[10px] uppercase font-bold text-gray-500 tracking-widest ml-1">Copy Invitation Link</p>
          <div className="relative">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none text-gray-400"
            />
            <button 
              onClick={handleCopy}
              className="absolute right-2 top-1.5 p-1.5 bg-brand-primary text-white rounded-lg hover:scale-105 transition-transform"
            >
              {copied ? <Check size={18} /> : <Copy size={18} />}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
