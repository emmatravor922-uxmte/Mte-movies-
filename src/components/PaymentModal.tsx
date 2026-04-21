import React, { useState, useEffect } from 'react';
import { Movie, PurchaseType } from '../types.ts';
import { X, Phone, CheckCircle, Download, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../lib/firebase.ts';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { saveMovieBlob } from '../lib/db.ts';
import { User } from 'firebase/auth';

interface PaymentModalProps {
  movie: Movie;
  user: User | null;
  isFreeUser: boolean;
  isOwned?: boolean;
  onClose: () => void;
}

export default function PaymentModal({ movie, user, isFreeUser, isOwned, onClose }: PaymentModalProps) {
  const [step, setStep] = useState<'options' | 'instructions' | 'confirming' | 'downloading' | 'success'>(
    (isFreeUser || isOwned) ? 'downloading' : 'options'
  );
  const [selectedOption, setSelectedOption] = useState<PurchaseType>('single');
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [senderPhone, setSenderPhone] = useState('');

  useEffect(() => {
    if (step === 'downloading') {
      startDownload();
    }
  }, [step]);
  const [submitting, setSubmitting] = useState(false);
  const phone = "0751579236";

  const options = [
    { type: 'single' as PurchaseType, label: 'Single Movie', price: 500 },
    { type: 'quarter_season' as PurchaseType, label: 'Quarter Season', price: 500 },
    { type: 'half_season' as PurchaseType, label: 'Half Season', price: 1000 },
    { type: 'full_season' as PurchaseType, label: 'Full Season', price: 2000 },
  ].filter(opt => movie.type === 'series' || opt.type === 'single');

  const submitPaymentRequest = async () => {
    if (!senderPhone || senderPhone.length < 10) {
      alert("Please enter a valid phone number");
      return;
    }
    
    setSubmitting(true);
    try {
      if (user) {
        await addDoc(collection(db, 'orders'), {
          userId: user.uid,
          userEmail: user.email,
          senderPhone: senderPhone,
          movieId: movie.id,
          movieTitle: movie.title,
          amount: options.find(o => o.type === selectedOption)?.price || 0,
          purchaseType: selectedOption,
          status: 'pending',
          createdAt: serverTimestamp()
        });
      }
      setStep('confirming');
    } catch (error) {
      console.error(error);
      alert("Failed to submit request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const startDownload = async () => {
    try {
      // Simulate real file download
      const response = await fetch(movie.videoUrl);
      const reader = response.body?.getReader();
      const contentLength = +(response.headers.get('Content-Length') || 0);

      let receivedLength = 0;
      const chunks: Uint8Array[] = [];

      if (!reader) throw new Error('Failed to start download');

      while(true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        receivedLength += value.length;
        if (contentLength) {
          setDownloadProgress(Math.round((receivedLength / contentLength) * 100));
        }
      }

      const blob = new Blob(chunks);
      await saveMovieBlob(movie.id, blob);
      
      // Also trigger a physical file download so it's "on the phone" files
      const downloadUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `${movie.title} - VJ ${movie.vj || 'Special'}.mp4`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(downloadUrl);
      
      // Record free downloads only (paid ones are recorded as completed by admin)
      if (user && isFreeUser && !isOwned) {
        await addDoc(collection(db, 'orders'), {
          userId: user.uid,
          userEmail: user.email,
          senderPhone: 'FREE_USER',
          movieId: movie.id,
          movieTitle: movie.title,
          amount: 0,
          purchaseType: 'single',
          status: 'completed',
          createdAt: serverTimestamp()
        });
      }

      setStep('success');
    } catch (error) {
      console.error(error);
      alert("Download failed. Please check your internet.");
      setStep('options');
    }
  };

  const handleConfirm = () => {
    if (isFreeUser) {
      setStep('downloading');
    } else {
      setStep('instructions');
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center px-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
      />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative w-full max-w-md glass-card p-6 md:p-8"
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors">
          <X size={24} />
        </button>

        {step === 'options' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-display uppercase tracking-tight">{movie.title}</h2>
              <p className="text-gray-400 text-sm">Select your purchase option</p>
            </div>

            <div className="space-y-3">
              {options.map((opt) => (
                <button
                  key={opt.type}
                  onClick={() => setSelectedOption(opt.type)}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${
                    selectedOption === opt.type 
                      ? 'border-brand-primary bg-brand-primary/10' 
                      : 'border-white/10 bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <span className="font-medium">{opt.label}</span>
                  <span className="text-brand-primary font-bold">{isFreeUser ? 'FREE' : `${opt.price} UGX`}</span>
                </button>
              ))}
            </div>

            <button onClick={handleConfirm} className="btn-primary w-full py-4 text-lg">
              {isFreeUser ? 'Start Download' : 'Proceed to Payment'}
            </button>
          </div>
        )}

        {step === 'instructions' && (
          <div className="space-y-6 text-center py-4">
            <div className="w-16 h-16 bg-brand-primary/20 text-brand-primary rounded-full flex items-center justify-center mx-auto mb-2">
              <Phone size={32} />
            </div>
            
            <div className="space-y-2">
              <h2 className="text-xl font-bold">1. Send Mobile Money</h2>
              <p className="text-gray-400 text-sm">Please send <span className="text-white font-bold">{options.find(o => o.type === selectedOption)?.price} UGX</span> to:</p>
              <div className="bg-white/10 rounded-xl p-4 text-3xl font-display tracking-widest text-brand-primary">
                {phone}
              </div>
            </div>

            <div className="space-y-4 text-left">
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-center">2. Enter Sender Phone</h2>
                <p className="text-gray-400 text-xs text-center">Provide the number you used to send the money so we can verify your payment.</p>
                <input
                  type="tel"
                  placeholder="e.g. 07XXXXXXXX"
                  value={senderPhone}
                  onChange={(e) => setSenderPhone(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-center text-lg focus:border-brand-primary focus:outline-none transition-all placeholder:text-gray-700"
                />
              </div>
            </div>

            <button 
              onClick={submitPaymentRequest} 
              disabled={submitting}
              className="btn-primary w-full py-4 flex items-center justify-center gap-2"
            >
              {submitting ? <Loader2 className="animate-spin" size={20} /> : 'Submit Payment Proof'}
            </button>
            
            <p className="text-[10px] text-gray-500 italic">By clicking submit, you confirm that you have sent the required amount to the number above.</p>
          </div>
        )}

        {step === 'confirming' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-10 space-y-6"
          >
            <div className="relative">
              <Loader2 className="w-16 h-16 text-brand-primary animate-spin mx-auto" />
              <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-brand-primary">
                 WAIT
              </div>
            </div>
            <div className="space-y-2 px-4">
              <h2 className="text-xl font-bold uppercase tracking-tight">Request Submitted</h2>
              <p className="text-gray-400 text-sm">The administrator is verifying your payment from <span className="text-white font-bold">{senderPhone}</span>. This usually takes 1-5 minutes.</p>
              <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 text-[11px] text-blue-400 mt-4">
                You can close this window now. The download will be enabled on this movie once approved.
              </div>
            </div>
            <button 
              onClick={onClose} 
              className="btn-secondary w-full"
            >
              Back to Movies
            </button>
          </motion.div>
        )}

        {step === 'downloading' && (
          <div className="text-center py-10 space-y-6">
            <div className="relative w-32 h-32 mx-auto">
              <svg className="w-full h-full" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="4" className="text-white/10" />
                <circle 
                  cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="4" className="text-brand-primary transition-all duration-300" 
                  strokeDasharray={`${downloadProgress * 2.827} 282.7`}
                  strokeLinecap="round"
                  transform="rotate(-90 50 50)"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <Download className="text-brand-primary mb-1" size={24} />
                <span className="text-xl font-bold">{downloadProgress}%</span>
              </div>
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold">Downloading Movie</h2>
              <p className="text-gray-400 text-sm">Please do not close this tab. The movie is being saved for offline viewing.</p>
            </div>
          </div>
        )}

        {step === 'success' && (
          <div className="text-center py-10 space-y-6">
            <div className="w-16 h-16 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle size={32} />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold">Download Complete!</h2>
              <p className="text-gray-400 text-sm">The movie has been saved to your downloads list. You can now watch it anytime.</p>
            </div>
            <button onClick={onClose} className="btn-primary w-full py-4">
              Go to Downloads
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
