import { useState } from 'react';
import { Zap, Gift, ShieldCheck, Loader2, Sparkles, BrainCircuit } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { useAuth } from '../hooks/useAuth';

export default function Redeem() {
  const { user } = useAuth();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleRedeem = async () => {
    if (!user) {
      setStatus({ type: 'error', message: 'Silakan login terlebih dahulu untuk klaim kode.' });
      return;
    }

    if (code !== '700') {
      setStatus({ type: 'error', message: 'Kode tidak valid. Silakan periksa kembali.' });
      return;
    }

    setLoading(true);
    try {
      // Logic for "Brain Sync" - unlocking premium status in Firestore
      // Using setDoc with merge: true to avoid "No document to update" error
      await setDoc(doc(db, 'users', user.uid), {
        userId: user.uid,
        email: user.email,
        displayName: user.displayName,
        isPremium: true,
        unlockedAt: new Date().toISOString(),
        tier: 'UNIFIED_NEURAL'
      }, { merge: true });
      
      setStatus({ 
        type: 'success', 
        message: 'KODE BERHASIL! Brain Sync Aktif. Sekarang semua AI Anda terhubung dengan satu otak yang sama.' 
      });
    } catch (error) {
      console.error(error);
      setStatus({ type: 'error', message: 'Terjadi kesalahan sistem saat sinkronisasi.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-full flex flex-col items-center justify-center p-6 bg-gray-50/50">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-white rounded-[48px] shadow-2xl shadow-black/5 border border-gray-100 overflow-hidden"
      >
        <div className="bg-black p-10 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
             <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/20 to-transparent" />
          </div>
          
          <div className="relative z-10 flex flex-col items-center">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-6 shadow-xl shadow-white/10 group">
              <Zap className="w-8 h-8 text-black fill-black group-hover:scale-110 transition-transform" />
            </div>
            <h1 className="text-white text-3xl font-black uppercase tracking-tighter mb-2">Redeem Center</h1>
            <p className="text-white/50 text-xs font-bold tracking-[0.2em] uppercase">Unleash Unified Intelligence</p>
          </div>
        </div>

        <div className="p-10 space-y-8">
          <div className="space-y-4">
            <label className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 px-2 leading-none">
              Masukkan Kode Rahasia
            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Ex: 000"
              className="w-full bg-gray-50 border-2 border-gray-100 rounded-3xl px-8 py-6 text-3xl font-black tracking-[0.5em] text-center focus:outline-none focus:border-black focus:ring-4 focus:ring-black/5 transition-all uppercase"
            />
          </div>

          <button
            onClick={handleRedeem}
            disabled={loading || !code}
            className="w-full py-6 bg-black text-white rounded-[24px] font-black text-xs tracking-[0.3em] uppercase hover:shadow-2xl hover:shadow-black/20 hover:-translate-y-1 active:translate-y-0 disabled:opacity-30 transition-all flex items-center justify-center gap-3"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Gift className="w-5 h-5" />}
            AKTIFKAN BRAIN SYNC
          </button>

          <AnimatePresence mode="wait">
            {status && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`p-6 rounded-3xl flex items-start gap-4 ${
                  status.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'
                }`}
              >
                {status.type === 'success' ? <ShieldCheck className="w-6 h-6 shrink-0" /> : <Zap className="w-6 h-6 shrink-0 grayscale" />}
                <p className="text-sm font-bold leading-relaxed">{status.message}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="pt-6 border-t border-gray-100">
            <div className="flex items-center gap-4 group">
               <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center shrink-0 border border-gray-100 group-hover:bg-black group-hover:text-white transition-colors">
                  <BrainCircuit className="w-5 h-5" />
               </div>
               <div>
                  <h4 className="text-[10px] font-black uppercase tracking-tight">Unified Cognition</h4>
                  <p className="text-[10px] text-gray-400 font-medium">Semua percakapan dan pengetahuan AI disinkronkan di setiap file dan proyek Anda.</p>
               </div>
            </div>
          </div>
        </div>
      </motion.div>
      
      <p className="text-center text-[10px] text-gray-400 mt-12 font-black tracking-widest uppercase opacity-50 max-w-sm">
        SISTEM SYNC TERJAMIN • KODE 700 MEMBUKA FITUR ELIT UNTUK PENGGUNA WHITEBOX AI
      </p>
    </div>
  );
}
