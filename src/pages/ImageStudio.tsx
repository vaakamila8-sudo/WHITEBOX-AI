import { useState } from 'react';
import { ImageIcon, Sparkles, Loader2, Download, Maximize2, Share2, Wand2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generateImageAI } from '../lib/gemini';

export default function ImageStudio() {
  const [prompt, setPrompt] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<string[]>([]);

  const handleGenerate = async () => {
    if (!prompt.trim() || loading) return;
    setLoading(true);

    try {
      const result = await generateImageAI(prompt);
      setImage(result);
      setHistory(prev => [result, ...prev].slice(0, 5));
    } catch (error) {
      console.error(error);
      alert('Failed to generate image. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 md:p-12 max-w-7xl mx-auto w-full h-full flex flex-col">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-black rounded-2xl flex items-center justify-center">
            <ImageIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-black tracking-tight uppercase">Image Studio</h1>
            <p className="text-gray-500 font-medium">Neural engine for visual synthesis.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 flex-1 overflow-hidden">
        <div className="xl:col-span-4 flex flex-col gap-6">
          <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm space-y-6">
            <div className="space-y-4">
              <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Visualization Prompt</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="A futuristic white laboratory with floating holographic displays, clean 3D render, minimalist aesthetic..."
                className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl p-5 focus:outline-none focus:border-black transition-all min-h-[160px] text-sm leading-relaxed"
              />
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading || !prompt.trim()}
              className="w-full py-4 bg-black text-white font-black rounded-2xl shadow-xl hover:shadow-black/20 hover:-translate-y-1 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:translate-y-0"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  SYNTHESIZING...
                </>
              ) : (
                <>
                  <Wand2 className="w-5 h-5" />
                  GENERATE ASSET
                </>
              )}
            </button>
          </div>

          <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm flex-1">
            <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-6">Recent generations</h3>
            <div className="grid grid-cols-2 gap-4">
              {history.map((h, i) => (
                <button 
                  key={i} 
                  onClick={() => setImage(h)}
                  className="aspect-square rounded-xl overflow-hidden border border-gray-100 transition-transform hover:scale-105"
                >
                  <img src={h} alt="history" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </button>
              ))}
              {history.length === 0 && (
                <div className="col-span-2 aspect-video bg-gray-50 rounded-2xl flex items-center justify-center border-2 border-dashed border-gray-100">
                  <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">No history yet</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="xl:col-span-8 bg-gray-50 rounded-[40px] border border-gray-100 relative overflow-hidden flex items-center justify-center min-h-[500px]">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-4 py-20"
              >
                <div className="w-24 h-24 relative">
                   <div className="absolute inset-0 border-4 border-gray-100 rounded-full" />
                   <motion.div 
                     className="absolute inset-0 border-4 border-black border-t-transparent rounded-full"
                     animate={{ rotate: 360 }}
                     transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                   />
                </div>
                <div className="text-center">
                  <p className="font-black text-sm uppercase tracking-widest">Processing Tensor Data</p>
                  <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">This may take up to 10 seconds</p>
                </div>
              </motion.div>
            ) : image ? (
              <motion.div
                key="image"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full h-full flex items-center justify-center p-8 group"
              >
                <div className="relative max-w-full max-h-full shadow-2xl rounded-3xl overflow-hidden ring-1 ring-black/5">
                  <img 
                    src={image} 
                    alt="Generated" 
                    className="w-full max-h-[70vh] object-contain bg-white" 
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-3 bg-white/90 backdrop-blur rounded-xl shadow-lg hover:bg-white transition-colors">
                      <Download className="w-4 h-4" />
                    </button>
                    <button className="p-3 bg-white/90 backdrop-blur rounded-xl shadow-lg hover:bg-white transition-colors">
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center gap-4 text-gray-300"
              >
                <Sparkles className="w-20 h-20 opacity-20" />
                <p className="font-black text-xs uppercase tracking-[0.2em]">Ready for visual execution</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
