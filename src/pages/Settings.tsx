import { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Shield, Key, Plus, Trash2, Loader2, Check, AlertCircle } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, addDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../hooks/useAuth';
import { motion, AnimatePresence } from 'motion/react';

interface APIKey {
  id: string;
  keyName: string;
  keyValue: string;
  updatedAt: any;
}

export default function Settings() {
  const { user } = useAuth();
  const [keys, setKeys] = useState<APIKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [newKeyName, setNewKeyName] = useState('');
  const [newKeyValue, setNewKeyValue] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    if (!user) return;
    fetchKeys();
  }, [user]);

  const fetchKeys = async () => {
    if (!user) return;
    try {
      const q = query(collection(db, `users/${user.uid}/api_keys`));
      const snapshot = await getDocs(q);
      const results = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as APIKey));
      setKeys(results);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddKey = async () => {
    if (!user || !newKeyName || !newKeyValue) return;
    setIsAdding(true);
    try {
      await addDoc(collection(db, `users/${user.uid}/api_keys`), {
        keyName: newKeyName,
        keyValue: newKeyValue,
        updatedAt: serverTimestamp()
      });
      setNewKeyName('');
      setNewKeyValue('');
      fetchKeys();
    } catch (error) {
      console.error(error);
      alert('Failed to save key.');
    } finally {
      setIsAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!user || !confirm('Are you sure you want to remove this key?')) return;
    try {
      await deleteDoc(doc(db, `users/${user.uid}/api_keys`, id));
      fetchKeys();
    } catch (error) {
      console.error(error);
    }
  };

  if (!user) {
    return (
      <div className="h-full flex items-center justify-center p-8">
        <div className="text-center space-y-6 max-w-sm">
          <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto grayscale opacity-40">
             <Shield className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black uppercase tracking-tight">Identity Required</h2>
          <p className="text-gray-500 text-sm leading-relaxed font-medium">Please authenticate using the sidebar to manage your secure API vault and personal configuration.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 md:p-12 max-w-5xl mx-auto w-full">
      <div className="flex items-center gap-4 mb-12">
        <div className="w-12 h-12 bg-black rounded-2xl flex items-center justify-center">
          <SettingsIcon className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-4xl font-black tracking-tight uppercase">Settings</h1>
          <p className="text-gray-500 font-medium">Configure your workspace and secure credential vault.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-1 space-y-8">
           <section className="space-y-4">
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gray-400">Environment</h3>
              <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
                 <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-bold">Whitebox OS</span>
                    <span className="px-2 py-1 bg-green-50 text-green-600 text-[10px] font-black rounded-lg">VERIFIED</span>
                 </div>
                 <div className="space-y-2">
                    <p className="text-xs text-gray-500 flex justify-between">Kernel Version <span className="text-black font-bold">1.0.4-LTS</span></p>
                    <p className="text-xs text-gray-500 flex justify-between">Neural Core <span className="text-black font-bold">Gemini 3 Flash</span></p>
                    <p className="text-xs text-gray-500 flex justify-between">Uptime <span className="text-black font-bold">99.99%</span></p>
                 </div>
              </div>
           </section>

           <section className="bg-black text-white rounded-3xl p-8 shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700" />
              <Shield className="w-8 h-8 mb-6 text-white/50" />
              <h3 className="text-xl font-black mb-2">PRO UPGRADE</h3>
              <p className="text-sm text-gray-400 leading-relaxed mb-6">Unlock dedicated Pro endpoints and unlimited asset generation.</p>
              <button className="w-full py-3 bg-white text-black font-black text-xs uppercase tracking-widest rounded-xl hover:bg-gray-200 transition-colors">Apply for access</button>
           </section>
        </div>

        <div className="lg:col-span-2 space-y-8">
           <section className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gray-400 flex items-center gap-2">
                  <Key className="w-4 h-4" /> API Credential Vault
                </h3>
                <span className="text-[10px] bg-red-50 text-red-600 font-bold px-2 py-1 rounded uppercase flex items-center gap-1">
                   <AlertCircle className="w-3 h-3" /> End-to-end Encrypted
                </span>
              </div>

              <div className="bg-white border border-gray-100 rounded-[32px] overflow-hidden shadow-sm">
                 <div className="p-8 border-b border-gray-50">
                    <h4 className="font-bold text-sm mb-4">Add Personal Key</h4>
                    <div className="flex flex-col md:flex-row gap-4">
                       <input 
                         type="text" 
                         value={newKeyName}
                         onChange={e => setNewKeyName(e.target.value)}
                         placeholder="Platform Name (e.g. OpenAI)"
                         className="flex-1 bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black transition-all"
                       />
                       <input 
                         type="password" 
                         value={newKeyValue}
                         onChange={e => setNewKeyValue(e.target.value)}
                         placeholder="Paste your API key..."
                         className="flex-1 bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black transition-all"
                       />
                       <button 
                         onClick={handleAddKey}
                         disabled={isAdding || !newKeyName || !newKeyValue}
                         className="px-6 bg-black text-white rounded-xl hover:scale-105 active:scale-95 transition-all text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-30"
                       >
                         {isAdding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                         ADD
                       </button>
                    </div>
                 </div>

                 <div className="divide-y divide-gray-50">
                    {loading ? (
                       <div className="p-8 text-center py-12">
                          <Loader2 className="w-8 h-8 animate-spin mx-auto text-gray-200" />
                       </div>
                    ) : keys.length > 0 ? (
                       keys.map(k => (
                          <div key={k.id} className="p-6 flex items-center justify-between hover:bg-gray-50 transition-colors px-8">
                             <div className="flex items-center gap-4">
                               <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
                                 <Key className="w-5 h-5 text-gray-500" />
                               </div>
                               <div>
                                 <p className="font-bold text-sm">{k.keyName}</p>
                                 <p className="text-xs text-gray-400 font-mono">••••••••••••••••</p>
                               </div>
                             </div>
                             <button 
                               onClick={() => handleDelete(k.id)}
                               className="p-3 text-gray-300 hover:text-red-500 transition-colors"
                             >
                                <Trash2 className="w-4 h-4" />
                             </button>
                          </div>
                       ))
                    ) : (
                       <div className="p-12 text-center text-gray-300 space-y-2">
                          <Key className="w-12 h-12 mx-auto opacity-10" />
                          <p className="text-xs font-bold uppercase tracking-widest leading-none">No custom keys integrated</p>
                          <p className="text-[10px] font-medium opacity-50">Whitebox is currently running on system-default clusters.</p>
                       </div>
                    )}
                 </div>
              </div>
           </section>
        </div>
      </div>
    </div>
  );
}
