import React from 'react';
import { Home, Download, Shield, LogIn, LogOut, Clapperboard, Share2, Smartphone } from 'lucide-react';
import { User } from 'firebase/auth';

interface NavbarProps {
  activeTab: 'home' | 'downloads' | 'admin';
  setActiveTab: (tab: 'home' | 'downloads' | 'admin') => void;
  user: User | null;
  signIn: () => void;
  signOut: () => void;
  isAdmin: boolean;
  canInstall?: boolean;
  installApp?: () => void;
  onShare: () => void;
}

export default function Navbar({ activeTab, setActiveTab, user, signIn, signOut, isAdmin, canInstall, installApp, onShare }: NavbarProps) {
  return (
    <nav className="border-b border-white/5 bg-brand-bg/80 backdrop-blur-md sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div 
          className="flex items-center gap-2 cursor-pointer" 
          onClick={() => setActiveTab('home')}
        >
          <div className="w-10 h-10 bg-brand-primary rounded-lg flex items-center justify-center">
            <Clapperboard className="text-white w-6 h-6" />
          </div>
          <span className="font-display text-2xl tracking-tighter text-white">TRAVOR <span className="text-brand-primary">MOVIES</span></span>
        </div>

        <div className="hidden md:flex items-center gap-8">
          <button 
            onClick={() => setActiveTab('home')}
            className={`flex items-center gap-2 transition-colors ${activeTab === 'home' ? 'text-brand-primary' : 'text-gray-400 hover:text-white'}`}
          >
            <Home size={20} />
            <span className="text-sm font-medium">Browse</span>
          </button>
          <button 
            onClick={() => setActiveTab('downloads')}
            className={`flex items-center gap-2 transition-colors ${activeTab === 'downloads' ? 'text-brand-primary' : 'text-gray-400 hover:text-white'}`}
          >
            <Download size={20} />
            <span className="text-sm font-medium">Downloads</span>
          </button>
          {isAdmin && (
            <button 
              onClick={() => setActiveTab('admin')}
              className={`flex items-center gap-2 transition-colors ${activeTab === 'admin' ? 'text-brand-primary' : 'text-gray-400 hover:text-white'}`}
            >
              <Shield size={20} />
              <span className="text-sm font-medium">Admin</span>
            </button>
          )}
          <button 
            onClick={onShare}
            className="flex items-center gap-2 text-gray-400 hover:text-green-500 transition-colors"
          >
            <Share2 size={20} />
            <span className="text-sm font-medium">Invite</span>
          </button>
          {canInstall && (
            <button 
              onClick={installApp}
              className="flex items-center gap-2 text-brand-primary animate-pulse"
            >
              <Smartphone size={20} />
              <span className="text-sm font-bold uppercase">Install App</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-3">
              <img src={user.photoURL || ''} alt="" className="w-8 h-8 rounded-full border border-white/10" referrerPolicy="no-referrer" />
              <button onClick={signOut} className="text-gray-400 hover:text-white transition-colors">
                <LogOut size={20} />
              </button>
            </div>
          ) : (
            <button onClick={signIn} className="btn-primary flex items-center gap-2 !py-1.5">
              <LogIn size={18} />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Nav */}
      <div className="md:hidden flex border-t border-white/5 items-center justify-around py-3">
        <button onClick={() => setActiveTab('home')} className={activeTab === 'home' ? 'text-brand-primary' : 'text-gray-500'}>
          <Home size={24} />
        </button>
        <button onClick={() => setActiveTab('downloads')} className={activeTab === 'downloads' ? 'text-brand-primary' : 'text-gray-500'}>
          <Download size={24} />
        </button>
        <button onClick={onShare} className="text-gray-500 hover:text-green-500">
          <Share2 size={24} />
        </button>
        {canInstall && (
          <button onClick={installApp} className="text-brand-primary animate-bounce">
            <Smartphone size={24} />
          </button>
        )}
        {isAdmin && (
          <button onClick={() => setActiveTab('admin')} className={activeTab === 'admin' ? 'text-brand-primary' : 'text-gray-500'}>
            <Shield size={24} />
          </button>
        )}
      </div>
    </nav>
  );
}
