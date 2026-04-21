import React from 'react';
import { Shield, Lock, Eye, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';

interface PrivacyPolicyProps {
  onBack: () => void;
}

export default function PrivacyPolicy({ onBack }: PrivacyPolicyProps) {
  return (
    <div className="min-h-screen bg-brand-bg text-gray-100 p-8">
      <div className="max-w-3xl mx-auto space-y-8">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft size={20} />
          <span>Back to App</span>
        </button>

        <div className="space-y-4">
          <div className="w-16 h-16 bg-brand-primary/20 text-brand-primary rounded-2xl flex items-center justify-center">
            <Shield size={32} />
          </div>
          <h1 className="text-4xl font-display uppercase tracking-tight">Privacy Policy</h1>
          <p className="text-gray-400">Last updated: April 20, 2026</p>
        </div>

        <section className="space-y-4 bg-white/5 p-6 rounded-2xl border border-white/10">
          <div className="flex items-center gap-3 text-brand-primary">
            <Eye size={20} />
            <h2 className="text-xl font-bold uppercase">Information We Collect</h2>
          </div>
          <p className="text-gray-300 leading-relaxed">
            Travor Movies collects minimal user information primarily for authentication and order tracking. This includes your email (provided via Google Login) and the phone number provided for Mobile Money payments.
          </p>
        </section>

        <section className="space-y-4 bg-white/5 p-6 rounded-2xl border border-white/10">
          <div className="flex items-center gap-3 text-brand-primary">
            <Lock size={20} />
            <h2 className="text-xl font-bold uppercase">Data Storage & Security</h2>
          </div>
          <p className="text-gray-300 leading-relaxed">
            Your movie downloads are stored locally on your device's browser database (IndexedDB). We use Google Firebase for secure data handling and authentication. We do not sell your personal information to third parties.
          </p>
        </section>

        <section className="space-y-4 bg-white/5 p-6 rounded-2xl border border-white/10">
          <div className="flex items-center gap-3 text-brand-primary">
            <Shield size={20} />
            <h2 className="text-xl font-bold uppercase">Contact Us</h2>
          </div>
          <p className="text-gray-300 leading-relaxed">
            If you have any questions regarding your privacy, please contact the administrator at tropfik2@gmail.com or via the payment support number 0751579236.
          </p>
        </section>

        <footer className="pt-8 text-center text-gray-600 text-xs">
          <p>© 2026 Travor Movies. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
}
