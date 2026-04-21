import React, { useState, useEffect } from 'react';
import { Upload, Plus, Trash2, Key, Loader2, FileVideo, ImageIcon, Shield, Check, X as CloseIcon, Clock, Phone, Mail, User as UserIcon, CheckCircle } from 'lucide-react';
import { db, storage } from '../lib/firebase.ts';
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { motion, AnimatePresence } from 'motion/react';
import { Order } from '../types.ts';

export default function AdminPanel() {
  const [activeAdminTab, setActiveAdminTab] = useState<'upload' | 'orders'>('upload');
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [password, setPassword] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState({ video: 0, thumbnail: 0 });
  const [orders, setOrders] = useState<Order[]>([]);

  const [formData, setFormData] = useState({
    title: '',
    vj: 'VJ Junior',
    category: 'Action',
    type: 'single' as 'single' | 'series',
    description: '',
  });

  const [files, setFiles] = useState<{ video: File | null; thumbnail: File | null }>({
    video: null,
    thumbnail: null,
  });

  useEffect(() => {
    if (isAuthorized) {
      const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        setOrders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order)));
      });
      return () => unsubscribe();
    }
  }, [isAuthorized]);

  const approveOrder = async (orderId: string) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: 'completed',
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error(error);
      alert('Failed to approve order');
    }
  };

  const deleteOrder = async (orderId: string) => {
    if (!confirm('Are you sure you want to delete this order?')) return;
    try {
      await deleteDoc(doc(db, 'orders', orderId));
    } catch (error) {
      console.error(error);
      alert('Failed to delete order');
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'Travor 1234') {
      setIsAuthorized(true);
    } else {
      alert('Incorrect Password');
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!files.video || !files.thumbnail) {
      alert('Please select both video and thumbnail files');
      return;
    }

    setUploading(true);

    try {
      // 1. Upload Thumbnail
      const thumbRef = ref(storage, `thumbnails/${Date.now()}_${files.thumbnail.name}`);
      const thumbUpload = uploadBytesResumable(thumbRef, files.thumbnail);
      
      const thumbUrl = await new Promise<string>((resolve, reject) => {
        thumbUpload.on('state_changed', 
          (snap) => setProgress(p => ({ ...p, thumbnail: (snap.bytesTransferred / snap.totalBytes) * 100 })),
          reject,
          async () => resolve(await getDownloadURL(thumbUpload.snapshot.ref))
        );
      });

      // 2. Upload Video
      const videoRef = ref(storage, `videos/${Date.now()}_${files.video.name}`);
      const videoUpload = uploadBytesResumable(videoRef, files.video);
      
      const videoUrl = await new Promise<string>((resolve, reject) => {
        videoUpload.on('state_changed', 
          (snap) => setProgress(p => ({ ...p, video: (snap.bytesTransferred / snap.totalBytes) * 100 })),
          reject,
          async () => resolve(await getDownloadURL(videoUpload.snapshot.ref))
        );
      });

      // 3. Save to Firestore
      await addDoc(collection(db, 'movies'), {
        ...formData,
        videoUrl,
        thumbnailUrl: thumbUrl,
        createdAt: serverTimestamp(),
        pricing: {
          single: 500,
          quarter: 500,
          half: 1000,
          full: 2000
        }
      });

      alert('Movie uploaded successfully!');
      setUploading(false);
      setFormData({
        title: '',
        vj: 'VJ Junior',
        category: 'Action',
        type: 'single',
        description: '',
      });
      setFiles({ video: null, thumbnail: null });
      setProgress({ video: 0, thumbnail: 0 });
    } catch (error) {
      console.error(error);
      alert('Upload failed');
      setUploading(false);
    }
  };

  if (!isAuthorized) {
    return (
      <div className="max-w-md mx-auto py-20 text-center space-y-8">
        <div className="w-20 h-20 bg-brand-primary/20 text-brand-primary rounded-3xl flex items-center justify-center mx-auto">
          <Shield size={40} />
        </div>
        <div className="space-y-2">
          <h2 className="text-4xl font-display uppercase tracking-tight">Admin Portal</h2>
          <p className="text-gray-500">This area is restricted to platform administrators. Please authenticate to manage movies and orders.</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="password"
            placeholder="Master Key"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-center text-xl tracking-widest focus:border-brand-primary focus:outline-none transition-all"
          />
          <button type="submit" className="btn-primary w-full py-4 text-lg">Authenticate</button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-display uppercase tracking-tight">Management Console</h2>
          <p className="text-gray-500">Control movies and verify customer payments</p>
        </div>
        
        <div className="flex bg-white/5 p-1 rounded-2xl border border-white/10">
          {(['upload', 'orders'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveAdminTab(tab)}
              className={`px-8 py-2 rounded-xl text-sm font-bold uppercase tracking-wider transition-all ${
                activeAdminTab === tab ? 'bg-brand-primary text-white shadow-lg' : 'text-gray-500 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <button onClick={() => setIsAuthorized(false)} className="text-gray-500 hover:text-white transition-colors flex items-center gap-2">
          <Key size={16} />
          <span className="text-sm">Lock Session</span>
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeAdminTab === 'upload' ? (
          <motion.div
            key="upload"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <form onSubmit={handleUpload} className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="space-y-2">
                   <label className="text-sm font-semibold text-gray-400 ml-1">Movie Title</label>
                   <input
                     required
                     type="text"
                     value={formData.title}
                     onChange={e => setFormData({ ...formData, title: e.target.value })}
                     className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:border-brand-primary focus:outline-none transition-all"
                     placeholder="e.g. John Wick 4"
                   />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                     <label className="text-sm font-semibold text-gray-400 ml-1">VJ Version</label>
                     <select
                       value={formData.vj}
                       onChange={e => setFormData({ ...formData, vj: e.target.value })}
                       className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:border-brand-primary focus:outline-none"
                     >
                       {['VJ Junior', 'VJ Emmy', 'VJ Kevo', 'VJ Martin K', 'VJ Jingo', 'VJ Mark'].map(vj => (
                         <option key={vj} value={vj} className="bg-brand-bg">{vj}</option>
                       ))}
                     </select>
                  </div>
                  <div className="space-y-2">
                     <label className="text-sm font-semibold text-gray-400 ml-1">Category</label>
                     <select
                       value={formData.category}
                       onChange={e => setFormData({ ...formData, category: e.target.value })}
                       className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:border-brand-primary focus:outline-none"
                     >
                       {['Trending', 'Animation', 'Action', 'Romance', 'Horror', 'Documentary'].map(cat => (
                         <option key={cat} value={cat} className="bg-brand-bg">{cat}</option>
                       ))}
                     </select>
                  </div>
                </div>

                <div className="space-y-2">
                   <label className="text-sm font-semibold text-gray-400 ml-1">Production Type</label>
                   <div className="flex gap-4">
                      {['single', 'series'].map(t => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setFormData({ ...formData, type: t as any })}
                          className={`flex-1 py-3 rounded-xl border transition-all capitalize font-medium ${
                            formData.type === t ? 'bg-brand-primary/10 border-brand-primary text-brand-primary' : 'bg-white/5 border-white/10 text-gray-500 hover:text-white'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                   </div>
                </div>

                <div className="space-y-2">
                   <label className="text-sm font-semibold text-gray-400 ml-1">Description</label>
                   <textarea
                     rows={4}
                     value={formData.description}
                     onChange={e => setFormData({ ...formData, description: e.target.value })}
                     className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:border-brand-primary focus:outline-none transition-all"
                     placeholder="Briefly describe the movie plot..."
                   />
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-400 ml-1">Movie Thumbnail</label>
                  <div className="relative group">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={e => setFiles({ ...files, thumbnail: e.target.files?.[0] || null })}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <div className="border-2 border-dashed border-white/10 rounded-2xl aspect-video flex flex-col items-center justify-center gap-3 bg-white/5 group-hover:bg-white/10 transition-all">
                      {files.thumbnail ? (
                        <div className="flex flex-col items-center gap-2">
                          <CheckCircle className="text-green-500" />
                          <span className="text-xs text-gray-300">{files.thumbnail.name}</span>
                        </div>
                      ) : (
                        <>
                          <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center text-gray-500">
                            <ImageIcon />
                          </div>
                          <span className="text-xs text-gray-500">Choose from Gallery or Drive</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-400 ml-1">Movie File (MP4/MKV)</label>
                  <div className="relative group">
                    <input
                      type="file"
                      accept="video/*"
                      onChange={e => setFiles({ ...files, video: e.target.files?.[0] || null })}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <div className="border-2 border-dashed border-white/10 rounded-2xl aspect-video flex flex-col items-center justify-center gap-3 bg-white/5 group-hover:bg-white/10 transition-all">
                      {files.video ? (
                        <div className="flex flex-col items-center gap-2">
                          <CheckCircle className="text-green-500" />
                          <span className="text-xs text-gray-300">{files.video.name}</span>
                        </div>
                      ) : (
                        <>
                          <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center text-gray-500">
                            <FileVideo />
                          </div>
                          <span className="text-xs text-gray-500">Select Movie File</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {uploading ? (
                  <div className="space-y-4 pt-4">
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-gray-500 px-1">
                        <span>Uploading Thumbnail</span>
                        <span>{Math.round(progress.thumbnail)}%</span>
                      </div>
                      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-brand-primary" style={{ width: `${progress.thumbnail}%` }} />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-gray-500 px-1">
                        <span>Uploading Video</span>
                        <span>{Math.round(progress.video)}%</span>
                      </div>
                      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-brand-primary" style={{ width: `${progress.video}%` }} />
                      </div>
                    </div>
                    <div className="flex items-center justify-center gap-2 text-brand-primary text-sm font-bold animate-pulse">
                      <Loader2 className="animate-spin" size={16} />
                      Processing...
                    </div>
                  </div>
                ) : (
                  <button type="submit" className="btn-primary w-full py-4 text-lg flex items-center justify-center gap-2">
                    <Upload size={20} />
                    Publish Movie
                  </button>
                )}
              </div>
            </form>
          </motion.div>
        ) : (
          <motion.div
            key="orders"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 gap-4">
              {orders.length === 0 ? (
                <div className="text-center py-20 bg-white/5 rounded-3xl border border-dashed border-white/10">
                  <Clock className="text-gray-600 mx-auto mb-4" size={48} />
                  <p className="text-gray-400">No payment requests yet.</p>
                </div>
              ) : (
                orders.map(order => (
                  <div key={order.id} className={`glass-card p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-l-4 ${
                    order.status === 'completed' ? 'border-l-green-500' : 'border-l-brand-primary animate-pulse'
                  }`}>
                    <div className="flex items-center gap-6">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                        order.status === 'completed' ? 'bg-green-500/10 text-green-500' : 'bg-brand-primary/10 text-brand-primary'
                      }`}>
                         {order.status === 'completed' ? <Check size={28} /> : <Clock size={28} />}
                      </div>
                      
                      <div className="space-y-1">
                        <h4 className="text-lg font-bold text-white uppercase tracking-tight leading-none">
                          {order.movieTitle}
                        </h4>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                          <span className="flex items-center gap-1.5"><Phone size={12} /> {order.senderPhone}</span>
                          <span className="flex items-center gap-1.5 font-bold text-brand-primary"><Plus size={12} /> {order.amount} UGX</span>
                          <span className="flex items-center gap-1.5 lowercase"><UserIcon size={12} /> {order.purchaseType.replace('_', ' ')}</span>
                          <span className="flex items-center gap-1.5"><Mail size={12} /> {order.userEmail}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 w-full md:w-auto">
                      {order.status === 'pending' ? (
                        <>
                          <button 
                            onClick={() => approveOrder(order.id)}
                            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all flex-1 md:flex-none justify-center"
                          >
                            <Check size={18} />
                            Approve
                          </button>
                          <button 
                            onClick={() => deleteOrder(order.id)}
                            className="bg-red-500/10 hover:bg-red-500/20 text-red-500 p-2 rounded-xl transition-all"
                          >
                            <CloseIcon size={20} />
                          </button>
                        </>
                      ) : (
                        <div className="flex items-center gap-3">
                           <span className="text-xs font-bold text-green-500 bg-green-500/10 px-3 py-1 rounded-full uppercase">Verified</span>
                           <button 
                            onClick={() => deleteOrder(order.id)}
                            className="bg-white/5 hover:bg-white/10 text-gray-500 p-2 rounded-xl transition-all"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
