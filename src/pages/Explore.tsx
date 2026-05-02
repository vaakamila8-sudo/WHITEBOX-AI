import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { Globe, Search, Play, User as UserIcon, Calendar, ArrowUpRight, Cpu } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

interface AIModel {
  id: string;
  name: string;
  description: string;
  creatorName: string;
  creatorPhoto: string;
  createdAt: any;
  isPublic: boolean;
}

export default function Explore() {
  const [ais, setAis] = useState<AIModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    async function fetchAIs() {
      try {
        const q = query(
          collection(db, 'custom_ais'), 
          where('isPublic', '==', true),
          orderBy('createdAt', 'desc'),
          limit(12)
        );
        const snapshot = await getDocs(q);
        const results = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AIModel));
        setAis(results);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    fetchAIs();
  }, []);

  const filteredAIs = ais.filter(ai => 
    ai.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    ai.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 md:p-12 max-w-7xl mx-auto w-full">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-black rounded-2xl flex items-center justify-center">
            <Globe className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-black tracking-tight uppercase">Public Hub</h1>
            <p className="text-gray-500 font-medium">Explore intelligence engineered by the community.</p>
          </div>
        </div>

        <div className="relative group w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-black transition-colors" />
          <input 
            type="text" 
            placeholder="Search clusters..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-gray-100 rounded-2xl pl-12 pr-6 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 shadow-sm transition-all"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="h-64 bg-gray-100 rounded-[32px] animate-pulse" />
          ))}
        </div>
      ) : filteredAIs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAIs.map((ai) => (
            <motion.div
              key={ai.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm hover:shadow-xl transition-all group flex flex-col justify-between min-h-[320px]"
            >
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                   <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center group-hover:bg-black group-hover:text-white transition-colors">
                     <Cpu className="w-7 h-7" />
                   </div>
                   <button className="p-3 bg-gray-50 rounded-xl hover:bg-black hover:text-white transition-all transform hover:rotate-12">
                     <ArrowUpRight className="w-4 h-4" />
                   </button>
                </div>
                <div>
                   <h3 className="text-xl font-black tracking-tight text-gray-900 group-hover:text-black transition-colors">{ai.name}</h3>
                   <p className="text-sm text-gray-500 leading-relaxed line-clamp-3 mt-2">{ai.description}</p>
                </div>
              </div>

              <div className="pt-6 border-t border-gray-50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img src={ai.creatorPhoto} alt={ai.creatorName} className="w-6 h-6 rounded-full" referrerPolicy="no-referrer" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{ai.creatorName}</span>
                </div>
                <div className="flex items-center gap-1.5">
                   <Calendar className="w-3 h-3 text-gray-300" />
                   <span className="text-[10px] text-gray-300 font-bold uppercase">v1.0</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="py-20 text-center grayscale opacity-30">
          <Search className="w-16 h-16 mx-auto mb-4" />
          <h3 className="font-bold text-xl uppercase tracking-widest">No Intelligence Found</h3>
          <p className="text-sm text-gray-500 mt-2">Try a different search parameter or check your filter.</p>
        </div>
      )}
    </div>
  );
}
