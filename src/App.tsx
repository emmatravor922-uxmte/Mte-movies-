/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { auth, signIn, signOut } from './lib/firebase.ts';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Home, Download, Settings, Search, LogIn, LogOut, Upload, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Navbar from './components/Navbar.tsx';
import MovieGrid from './components/MovieGrid.tsx';
import DownloadsList from './components/DownloadsList.tsx';
import AdminPanel from './components/AdminPanel.tsx';
import Hero from './components/Hero.tsx';
import SearchBar from './components/SearchBar.tsx';
import ShareModal from './components/ShareModal.tsx';
import PrivacyPolicy from './components/PrivacyPolicy.tsx';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'home' | 'downloads' | 'admin'>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [vjFilter, setVjFilter] = useState('All');
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);

  useEffect(() => {
    // Check if already in standalone mode
    if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone) {
      setIsStandalone(true);
    }

    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
      console.log('App successfully installed');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const installApp = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    } else {
      alert("To install Travor Movies on your phone:\n\n1. Tap the 'Share' icon in your browser (bottom for iPhone, top for Android Chrome).\n2. Scroll down and tap 'Add to Home Screen'.\n3. Tap 'Add' to finish! 🍿🎬");
    }
  };

  const FREE_EMAIL = 'emmatravor922@gmail.com';
  const ADMIN_EMAILS = ['tropfik2@gmail.com', 'emmatravor922@gmail.com'];

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const isAdmin = user && ADMIN_EMAILS.includes(user.email || '');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-bg">
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="text-brand-primary font-display text-4xl"
        >
          TRAVOR
        </motion.div>
      </div>
    );
  }

  if (showPrivacy) {
    return <PrivacyPolicy onBack={() => setShowPrivacy(false)} />;
  }

  return (
    <div className="min-h-screen bg-brand-bg text-gray-100 flex flex-col">
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        user={user} 
        signIn={signIn} 
        signOut={signOut}
        isAdmin={!!isAdmin}
        canInstall={!isStandalone}
        installApp={installApp}
        onShare={() => setShowShareModal(true)}
      />

      <main className="flex-1 container mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <Hero onInstall={installApp} onShare={() => setShowShareModal(true)} canInstall={!isStandalone} />
              
              <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <SearchBar value={searchQuery} onChange={setSearchQuery} />
                <div className="flex gap-2 overflow-x-auto pb-2 w-full md:w-auto">
                  {['All', 'Trending', 'Animation', 'Action', 'Romance', 'Horror'].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setCategoryFilter(cat)}
                      className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
                        categoryFilter === cat ? 'bg-brand-primary text-white' : 'bg-white/5 hover:bg-white/10'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <MovieGrid 
                searchQuery={searchQuery} 
                categoryFilter={categoryFilter} 
                vjFilter={vjFilter}
                user={user}
                isFreeUser={user?.email === FREE_EMAIL}
              />
            </motion.div>
          )}

          {activeTab === 'downloads' && (
            <motion.div
              key="downloads"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <DownloadsList user={user} />
            </motion.div>
          )}

          {activeTab === 'admin' && isAdmin && (
            <motion.div
              key="admin"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
            >
              <AdminPanel />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="py-8 border-t border-white/5 text-center text-gray-500 text-sm">
        <p>© 2026 Travor Movies. All movies translated by legendary VJs.</p>
        <div className="mt-2 flex items-center justify-center gap-4">
          <p>Payments for downloads go to 0751579236</p>
          <span>•</span>
          <button 
            onClick={() => setShowPrivacy(true)}
            className="text-brand-primary hover:underline hover:text-brand-primary/80 transition-colors"
          >
            Privacy Policy
          </button>
        </div>
      </footer>

      <AnimatePresence>
        {showShareModal && <ShareModal onClose={() => setShowShareModal(false)} />}
      </AnimatePresence>
    </div>
  );
}
