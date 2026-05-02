import { useState, useRef } from 'react';
import { 
  Music, 
  Mic2, 
  Play, 
  Pause, 
  Volume2, 
  Download, 
  Sparkles, 
  Loader2, 
  Languages, 
  UserCircle2, 
  Wand2,
  ListMusic,
  User
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generateText } from '../lib/gemini';

const VOICES = [
  { id: 'en-US-Standard-A', name: 'Alice (US Female)', type: 'Female', mood: 'Calm' },
  { id: 'en-US-Standard-B', name: 'James (US Male)', type: 'Male', mood: 'Authoritative' },
  { id: 'en-GB-Standard-A', name: 'Sophie (UK Female)', type: 'Female', mood: 'Elegant' },
  { id: 'en-GB-Standard-B', name: 'Arthur (UK Male)', type: 'Male', mood: 'Classic' },
  { id: 'id-ID-Standard-A', name: 'Putri (ID Female)', type: 'Female', mood: 'Standard' },
];

export default function AudioLab() {
  const [activeTab, setActiveTab] = useState<'dubbing' | 'music'>('dubbing');
  const [text, setText] = useState('');
  const [selectedVoice, setSelectedVoice] = useState(VOICES[0]);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [lyrics, setLyrics] = useState('');
  const [isGeneratingLyrics, setIsGeneratingLyrics] = useState(false);

  // Dubbing / TTS logic (using Web Speech API for demo)
  const handleSynthesize = () => {
    if (!text.trim()) return;
    setIsSynthesizing(true);
    
    // Simulate neural processing time
    setTimeout(() => {
      const utterance = new SpeechSynthesisUtterance(text);
      // Try to match voice if possible (browser dependent)
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        // Just a simple heuristic for demo
        utterance.voice = voices.find(v => v.name.includes(selectedVoice.id)) || voices[0];
      }
      
      utterance.onstart = () => {
        setIsPlaying(true);
        setIsSynthesizing(false);
      };
      utterance.onend = () => setIsPlaying(false);
      
      window.speechSynthesis.speak(utterance);
    }, 1500);
  };

  const stopPlayback = () => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
  };

  const handleGenerateLyrics = async () => {
    setIsGeneratingLyrics(true);
    try {
      const prompt = `Tulis lirik lagu berkualitas tinggi dengan Bahasa Indonesia yang puitis atau keren. Tema: ${lyrics || 'Umum'}. Sertakan bagian verse, chorus, dan bridge.`;
      const response = await generateText(prompt, "Anda adalah penulis lagu dan lirik profesional yang mahir dalam Bahasa Indonesia.");
      setLyrics(response || 'Failed to generate.');
    } catch (error) {
      console.error(error);
    } finally {
      setIsGeneratingLyrics(false);
    }
  };

  return (
    <div className="p-4 md:p-12 max-w-7xl mx-auto w-full min-h-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-black rounded-[20px] flex items-center justify-center shadow-2xl shadow-black/20">
            <Music className="w-7 h-7 text-white" />
          </div>
          <div>
             <h1 className="text-4xl font-black tracking-tight uppercase">Laboratorium Audio</h1>
             <p className="text-gray-500 font-medium text-sm">Sintesis suara tingkat lanjut dan rekayasa vokal neural.</p>
          </div>
        </div>

        <div className="flex bg-white p-1.5 rounded-2xl border border-gray-100 shadow-sm">
          <button 
            onClick={() => setActiveTab('dubbing')}
            className={`px-6 py-2.5 rounded-xl text-xs font-black tracking-widest transition-all ${
              activeTab === 'dubbing' ? 'bg-black text-white shadow-lg' : 'text-gray-400 hover:text-black'
            }`}
          >
            DUBBING
          </button>
          <button 
            onClick={() => setActiveTab('music')}
            className={`px-6 py-2.5 rounded-xl text-xs font-black tracking-widest transition-all ${
              activeTab === 'music' ? 'bg-black text-white shadow-lg' : 'text-gray-400 hover:text-black'
            }`}
          >
            MUSIC GEN
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {activeTab === 'dubbing' ? (
          <>
            <div className="xl:col-span-4 space-y-6">
              <section className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm space-y-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Pustaka: Suara Neural</h3>
                  <span className="text-[10px] bg-green-50 text-green-600 px-2 py-0.5 rounded font-bold uppercase">5 Suara HD</span>
                </div>
                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 no-scrollbar">
                   {VOICES.map((v) => (
                     <button
                       key={v.id}
                       onClick={() => setSelectedVoice(v)}
                       className={`w-full flex items-center gap-3 p-3 rounded-2xl border-2 transition-all group ${
                         selectedVoice.id === v.id 
                           ? 'border-black bg-gray-50' 
                           : 'border-transparent hover:bg-gray-50 text-gray-500'
                       }`}
                     >
                       <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                         selectedVoice.id === v.id ? 'bg-black text-white' : 'bg-gray-100'
                       }`}>
                         {v.type === 'Female' ? <UserCircle2 className="w-5 h-5" /> : <User className="w-5 h-5" />}
                       </div>
                       <div className="text-left flex-1">
                          <p className={`text-xs font-bold leading-none mb-1 ${selectedVoice.id === v.id ? 'text-black' : ''}`}>{v.name}</p>
                          <p className="text-[10px] opacity-60 font-medium">{v.mood} • PCM 44.1kHz</p>
                       </div>
                       {selectedVoice.id === v.id && (
                         <div className="flex gap-0.5">
                            {[1,2,3].map(i => <div key={i} className="w-1 h-3 bg-black rounded-full animate-pulse" />)}
                         </div>
                       )}
                     </button>
                   ))}
                </div>
              </section>

              <section className="bg-black text-white p-8 rounded-[32px] shadow-2xl relative overflow-hidden group">
                 <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />
                 <div className="relative z-10">
                    <Mic2 className="w-8 h-8 mb-4 text-white/50" />
                    <h4 className="text-xl font-black mb-2 uppercase">Peniru Suara</h4>
                    <p className="text-xs text-white/50 leading-relaxed mb-6 font-medium">Unggah sampel audio 10 detik untuk melatih model neural dalam meniru suara secara instan.</p>
                    <button className="w-full py-4 bg-white text-black rounded-2xl font-black text-xs tracking-widest hover:bg-gray-200 transition-all flex items-center justify-center gap-2">
                       UNGGAH SAMPEL
                    </button>
                 </div>
              </section>
            </div>

            <div className="xl:col-span-8 space-y-6">
              <section className="bg-white p-8 md:p-12 rounded-[48px] border border-gray-100 shadow-sm flex flex-col min-h-[500px]">
                 <div className="flex items-center gap-3 mb-8">
                    <div className="w-2 h-2 bg-black rounded-full animate-ping" />
                    <span className="text-[10px] font-black tracking-widest uppercase text-gray-400">Synthesizer Console</span>
                 </div>

                 <textarea
                   value={text}
                   onChange={(e) => setText(e.target.value)}
                   placeholder="Masukkan teks untuk didubbing. Mesin neural akan menghasilkan suara berkualitas tinggi berdasarkan profil suara yang Anda pilih..."
                   className="flex-1 w-full text-2xl md:text-4xl font-black bg-transparent border-none focus:outline-none focus:ring-0 placeholder:text-gray-100 resize-none leading-tight"
                 />
                 
                 <div className="pt-12 flex flex-col md:flex-row md:items-center justify-between gap-8">
                    <div className="flex items-center gap-6">
                       <button
                         onClick={isPlaying ? stopPlayback : handleSynthesize}
                         disabled={isSynthesizing || !text.trim()}
                         className={`w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-xl hover:scale-105 active:scale-95 disabled:opacity-30 ${
                           isPlaying ? 'bg-red-500 text-white' : 'bg-black text-white'
                         }`}
                       >
                         {isSynthesizing ? <Loader2 className="w-8 h-8 animate-spin" /> : isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
                       </button>
                       <div>
                          <p className="text-xs font-black uppercase tracking-widest leading-none mb-1">
                             {isPlaying ? 'Aliran Sintesis...' : isSynthesizing ? 'Menyiapkan Inti...' : 'Siap diputar'}
                          </p>
                          <div className="flex flex-wrap gap-1 mt-1.5 h-4 items-center">
                             {(isPlaying || isSynthesizing ? [1,2,3,4,5,6,7,8,9,10] : [1,2,3]).map(i => (
                               <motion.div 
                                 key={i} 
                                 className="w-1 h-3 bg-gray-200 rounded-full"
                                 animate={{ height: (isPlaying || isSynthesizing) ? [12, 24, 12] : 12 }}
                                 transition={{ repeat: Infinity, duration: 0.5, delay: i * 0.1 }}
                               />
                             ))}
                          </div>
                       </div>
                    </div>

                    <div className="flex gap-4">
                       <button className="flex items-center gap-2 px-6 py-4 rounded-2xl bg-gray-50 text-gray-900 font-black text-xs tracking-widest hover:bg-gray-100 transition-all">
                          <Download className="w-4 h-4" /> EKSPOR WAV
                       </button>
                    </div>
                 </div>
              </section>
            </div>
          </>
        ) : (
          <div className="xl:col-span-12 grid grid-cols-1 lg:grid-cols-2 gap-8">
             <section className="bg-white p-10 rounded-[48px] border border-gray-100 shadow-sm space-y-8">
                <div className="flex justify-between items-center">
                   <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center">
                         <Wand2 className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="font-black uppercase tracking-tight">Sintesis Lirik</h3>
                   </div>
                   <button 
                     onClick={handleGenerateLyrics}
                     disabled={isGeneratingLyrics}
                     className="flex items-center gap-2 px-6 py-3 bg-black text-white rounded-xl text-xs font-black tracking-widest hover:scale-105 transition-all shadow-lg active:scale-95 disabled:opacity-50"
                   >
                      {isGeneratingLyrics ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                      BUAT LIRIK
                   </button>
                </div>

                <div className="relative group">
                   <textarea
                     value={lyrics}
                     onChange={(e) => setLyrics(e.target.value)}
                     placeholder="Tuliskan tema atau lirik di sini..."
                     className="w-full bg-gray-50 border-2 border-gray-100 rounded-3xl p-8 h-[400px] text-sm font-medium focus:outline-none focus:border-black transition-all leading-relaxed whitespace-pre-wrap"
                   />
                </div>
             </section>

             <section className="bg-white p-10 rounded-[48px] border border-gray-100 shadow-sm flex flex-col">
                <div className="flex items-center gap-3 mb-10">
                   <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center">
                      <ListMusic className="w-5 h-5 text-black" />
                   </div>
                   <div>
                      <h3 className="font-black uppercase tracking-tight">Rekayasa Melodik</h3>
                      <p className="text-[10px] text-gray-400 font-bold tracking-widest uppercase">Pilih gaya komposisi</p>
                   </div>
                </div>

                <div className="space-y-4 flex-1">
                   {['Lofi Hip Hop', 'Modern Pop', 'Electronic Synth', 'Cinematic Orchestral', 'Atmospheric Ambient'].map((genre) => (
                     <button key={genre} className="w-full flex items-center justify-between p-5 rounded-2xl bg-gray-50 hover:bg-gray-100 transition-all border-2 border-transparent hover:border-black/5 group">
                        <div className="flex items-center gap-4">
                           <div className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center group-hover:bg-black group-hover:text-white group-hover:border-black transition-all">
                              <Play className="w-4 h-4 ml-0.5" />
                           </div>
                           <span className="text-sm font-black uppercase tracking-widest">{genre}</span>
                        </div>
                        <span className="text-[10px] font-bold text-gray-300">HQ 320kbps</span>
                     </button>
                   ))}
                </div>

                <div className="mt-10 pt-10 border-t border-gray-50">
                    <button className="w-full py-5 bg-black text-white rounded-[24px] font-black uppercase tracking-[0.2em] shadow-xl hover:shadow-black/20 hover:-translate-y-1 active:translate-y-0 transition-all flex items-center justify-center gap-3">
                       <Volume2 className="w-6 h-6" /> BUAT TRACK
                    </button>
                    <p className="text-center text-[10px] text-gray-400 font-black tracking-widest mt-6 uppercase opacity-50 px-8">
                       Laboratorium Musik Neural V1.0 • Pipa AI Eksperimental
                    </p>
                </div>
             </section>
          </div>
        )}
      </div>
    </div>
  );
}
