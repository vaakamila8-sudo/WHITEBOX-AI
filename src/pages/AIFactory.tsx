import { useState, useEffect } from 'react';
import { FlaskConical, Play, Save, Loader2, Send, Bot, User, Trash2, Globe, Lock, Code } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, query, where, getDocs } from 'firebase/firestore';
import { useAuth } from '../hooks/useAuth';
import { generateText } from '../lib/gemini';
import ReactMarkdown from 'react-markdown';

interface AIModel {
  name: string;
  description: string;
  systemPrompt: string;
  language: string;
  isPublic: boolean;
}

export default function AIFactory() {
  const { user } = useAuth();
  const [model, setModel] = useState<AIModel>({
    name: 'Agen Kustom Saya',
    description: 'AI khusus untuk...',
    systemPrompt: 'Anda adalah asisten yang cerdas dan membantu.',
    language: 'Indonesia',
    isPublic: true,
  });

  const [testInput, setTestInput] = useState('');
  const [testMessages, setTestMessages] = useState<{role: 'user' | 'assistant', content: string}[]>([]);
  const [isTesting, setIsTesting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleTest = async () => {
    if (!testInput.trim() || isTesting) return;
    
    const userMsg = { role: 'user' as const, content: testInput };
    setTestMessages(prev => [...prev, userMsg]);
    setTestInput('');
    setIsTesting(true);

    try {
      const response = await generateText(testInput, model.systemPrompt);
      setTestMessages(prev => [...prev, { role: 'assistant' as const, content: response || 'Error.' }]);
    } catch (error) {
      console.error(error);
      setTestMessages(prev => [...prev, { role: 'assistant' as const, content: 'Test failed.' }]);
    } finally {
      setIsTesting(false);
    }
  };

  const handleSave = async () => {
    if (!user) return alert('Please login to save your AI.');
    if (!model.name.trim() || !model.systemPrompt.trim()) return alert('Name and System Prompt are required.');
    
    setIsSaving(true);
    try {
      await addDoc(collection(db, 'custom_ais'), {
        ...model,
        creatorId: user.uid,
        creatorName: user.displayName,
        creatorPhoto: user.photoURL,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      alert('AI Agent saved successfully!');
    } catch (error) {
      console.error(error);
      alert('Failed to save AI.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="p-8 md:p-12 h-screen flex flex-col overflow-hidden">
      <div className="flex items-center justify-between mb-8 shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-black rounded-2xl flex items-center justify-center shadow-lg">
            <FlaskConical className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tight">AI FACTORY</h1>
            <p className="text-gray-500 text-sm font-medium uppercase tracking-widest text-[10px]">Engineering Custom Intelligence</p>
          </div>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 px-6 py-3 bg-black text-white font-bold rounded-xl hover:scale-105 active:scale-95 transition-all shadow-md disabled:opacity-50"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            DEPLOY MODEL
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-2 gap-8 pb-8">
        {/* Editor Side */}
        <div className="overflow-y-auto space-y-6 pr-4 no-scrollbar">
          <section className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm space-y-6">
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-gray-400">Core Configuration</h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Agent Identity</label>
                <input 
                  type="text" 
                  value={model.name}
                  onChange={e => setModel(p => ({...p, name: e.target.value}))}
                  placeholder="e.g. Code Reviewer PRO"
                  className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black transition-all"
                />
              </div>
              
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Mission Description</label>
                <textarea 
                  value={model.description}
                  onChange={e => setModel(p => ({...p, description: e.target.value}))}
                  placeholder="Briefly describe what this AI does..."
                  className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black transition-all resize-none h-20"
                />
              </div>
            </div>
          </section>

          <section className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm space-y-6">
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-gray-400">System Blueprint</h3>
            <div className="relative">
              <textarea 
                value={model.systemPrompt}
                onChange={e => setModel(p => ({...p, systemPrompt: e.target.value}))}
                placeholder="Define the behavior, rules, and personality of your AI..."
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-5 text-sm font-mono focus:outline-none focus:border-black transition-all min-h-[300px] leading-relaxed"
              />
              <div className="absolute bottom-4 right-4 flex items-center gap-2">
                <span className="text-[10px] bg-gray-100 px-2 py-1 rounded font-bold text-gray-400">TOKENS: {model.systemPrompt.length}</span>
              </div>
            </div>
          </section>

          <section className="bg-white p-6 rounded-[24px] border border-gray-100 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-4">
               <div className={`p-2 rounded-lg ${model.isPublic ? 'bg-green-50 text-green-600' : 'bg-gray-50 text-gray-600'}`}>
                  {model.isPublic ? <Globe className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
               </div>
               <div>
                  <p className="text-xs font-bold uppercase">Visibility: {model.isPublic ? 'Public' : 'Private'}</p>
                  <p className="text-[10px] text-gray-400 font-medium">Public models are listed in the Explorer.</p>
               </div>
            </div>
            <button 
              onClick={() => setModel(p => ({...p, isPublic: !p.isPublic}))}
              className={`w-12 h-6 rounded-full relative transition-colors ${model.isPublic ? 'bg-black' : 'bg-gray-200'}`}
            >
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${model.isPublic ? 'left-7' : 'left-1'}`} />
            </button>
          </section>
        </div>

        {/* Live Preview Side */}
        <div className="bg-gray-50 border border-gray-100 rounded-[40px] flex flex-col overflow-hidden shadow-inner">
          <div className="px-8 py-4 bg-white border-b border-gray-100 flex items-center justify-between shrink-0">
             <div className="flex items-center gap-2">
               <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
               <span className="text-[10px] font-black tracking-widest uppercase text-gray-400">LAB PREVIEW MODE</span>
             </div>
             <button 
               onClick={() => setTestMessages([])}
               className="text-[10px] font-bold text-gray-400 hover:text-black uppercase tracking-wider"
             >
               Clear Console
             </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar">
            {testMessages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center opacity-20 filter grayscale">
                <Play className="w-12 h-12 mb-4" />
                <p className="text-sm font-bold uppercase tracking-widest text-gray-400">Initialize sequence to begin testing</p>
              </div>
            )}
            <AnimatePresence>
              {testMessages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[80%] flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-gray-200' : 'bg-black text-white'}`}>
                      {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                    </div>
                    <div className={`p-4 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-black text-white' : 'bg-white border border-gray-100 shadow-sm'}`}>
                       <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {isTesting && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-black text-white flex items-center justify-center animate-pulse">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="p-4 rounded-2xl bg-white border border-gray-100 shadow-sm flex items-center gap-2">
                   <div className="w-1.5 h-1.5 bg-black rounded-full animate-bounce [animation-delay:-0.3s]" />
                   <div className="w-1.5 h-1.5 bg-black rounded-full animate-bounce [animation-delay:-0.15s]" />
                   <div className="w-1.5 h-1.5 bg-black rounded-full animate-bounce" />
                </div>
              </div>
            )}
          </div>

          <div className="p-6 bg-white border-t border-gray-100 shrink-0">
             <div className="relative">
                <input 
                  type="text" 
                  value={testInput}
                  onChange={e => setTestInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleTest()}
                  placeholder="Test your AI here..."
                  className="w-full bg-gray-50 border border-gray-100 rounded-xl pl-5 pr-12 py-3 text-sm focus:outline-none focus:border-black transition-all"
                />
                <button 
                  onClick={handleTest}
                  disabled={isTesting || !testInput.trim()}
                  className="absolute right-2 top-2 p-1.5 bg-black text-white rounded-lg hover:scale-105 active:scale-95 disabled:opacity-30 disabled:scale-100 transition-all"
                >
                  <Send className="w-4 h-4" />
                </button>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
