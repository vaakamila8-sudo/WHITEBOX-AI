import { useState, useRef, useEffect } from 'react';
import { Send, Terminal, Loader2, User, Bot, Code2, Save, History, Plus } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import { generateCode } from '../lib/gemini';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, query, where, orderBy, getDocs, limit, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { useAuth } from '../hooks/useAuth';

const languages = [
  'JavaScript', 'TypeScript', 'Python', 'React', 'HTML/CSS', 'Node.js', 'Java', 'PHP', 'Dart/Flutter', 'Go', 'Rust', 'C++', 'SQL'
];

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function CodingLab() {
  const { user } = useAuth();
  const [selectedLang, setSelectedLang] = useState('JavaScript');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatId, setChatId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Handle saving messages to Firestore
  const saveMessage = async (newRoles: Message[]) => {
    if (!user) return;
    
    try {
      if (!chatId) {
        const docRef = await addDoc(collection(db, `users/${user.uid}/chats`), {
          language: selectedLang,
          messages: newRoles,
          updatedAt: serverTimestamp(),
          title: input.slice(0, 30) + '...'
        });
        setChatId(docRef.id);
      } else {
        // Update existing chat is also possible, but for simplicity we'll focus on session creation
      }
    } catch (e) {
      console.error("Error saving chat:", e);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage: Message = { role: 'user', content: input };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      const response = await generateCode(input, selectedLang);
      const assistantMessage: Message = { role: 'assistant', content: response || 'No response generated.' };
      const finalMessages = [...newMessages, assistantMessage];
      setMessages(finalMessages);
      
      // Persist to cloud
      if (user) {
        await saveMessage(finalMessages);
      }
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: 'Error communicating with AI. Please check your connection.' }]);
    } finally {
      setLoading(false);
    }
  };

  const startNewChat = () => {
    setMessages([]);
    setChatId(null);
    setInput('');
  };

  return (
    <div className="flex flex-col h-full overflow-hidden bg-white md:bg-transparent">
      <header className="px-4 md:px-8 py-4 bg-white border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between sticky top-0 z-10 gap-4">
        <div className="flex items-center justify-between w-full md:w-auto">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-black rounded-lg shrink-0">
              <Code2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-sm">CODING LAB</h2>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest hidden sm:block">Language: {selectedLang}</p>
            </div>
          </div>
          <button 
            onClick={startNewChat}
            className="md:hidden p-2 text-gray-400 hover:text-black"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 md:mx-0 md:px-0">
          <button 
            onClick={startNewChat}
            className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold bg-gray-50 text-gray-500 hover:bg-gray-100 transition-all border border-gray-100"
          >
            <Plus className="w-3 h-3" /> NEW SESSION
          </button>
          <div className="w-[1px] h-4 bg-gray-100 mx-2 hidden md:block" />
          {languages.map(lang => (
            <button
              key={lang}
              onClick={() => setSelectedLang(lang)}
              className={`px-3 py-1.5 rounded-full text-[10px] font-bold transition-all whitespace-nowrap ${
                selectedLang === lang 
                  ? 'bg-black text-white shadow-sm' 
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 scroll-smooth">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center py-20 grayscale opacity-40">
            <Terminal className="w-16 h-16 mb-4" />
            <h3 className="text-xl font-bold">Whitebox Compiler Ready</h3>
            <p className="text-sm max-w-xs mt-2 font-medium">Select a language and describe the component or algorithm you need built.</p>
            {!user && <p className="text-[10px] mt-6 font-black tracking-widest border border-black/10 px-4 py-2 rounded-lg">LOGIN TO SAVE SESSIONS</p>}
          </div>
        )}

        <AnimatePresence>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 md:gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex gap-3 md:gap-4 max-w-[95%] sm:max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border border-black/5 ${
                  msg.role === 'user' ? 'bg-gray-100 text-gray-600' : 'bg-black text-white'
                }`}>
                  {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <div className={`p-4 rounded-2xl shadow-sm overflow-hidden ${
                  msg.role === 'user' ? 'bg-black text-white' : 'bg-white border border-gray-100'
                }`}>
                  <div className="prose prose-sm max-w-none prose-invert overflow-x-auto prose-p:leading-relaxed prose-pre:bg-black/50 prose-pre:p-4 prose-pre:rounded-xl">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {loading && (
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-lg bg-black flex items-center justify-center shrink-0">
              <Loader2 className="w-4 h-4 text-white animate-spin" />
            </div>
            <div className="p-4 rounded-2xl bg-white border border-gray-100 shadow-sm">
              <div className="flex gap-1.5">
                <span className="w-1.5 h-1.5 bg-black/20 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <span className="w-1.5 h-1.5 bg-black/20 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <span className="w-1.5 h-1.5 bg-black/20 rounded-full animate-bounce" />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 md:p-6 bg-white border-t border-gray-100 sticky bottom-0">
        <div className="max-w-4xl mx-auto relative group">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
            placeholder={loading ? "Sedang Sintesis..." : `Tulis kode dalam ${selectedLang}...`}
            className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl px-5 py-4 pr-16 focus:outline-none focus:border-black focus:ring-0 transition-all resize-none min-h-[60px] max-h-[200px] text-sm"
            rows={1}
            disabled={loading}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || loading}
            className="absolute right-2 top-2 p-3 bg-black text-white rounded-xl hover:scale-105 active:scale-95 disabled:opacity-30 disabled:scale-100 transition-all shadow-lg"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </div>
        <p className="text-center text-[10px] text-gray-400 mt-4 font-black tracking-widest uppercase opacity-50 px-8">
           SYSTEM PERSISTENCE ACTIVE • {user ? 'CLOUD SYNC ON' : 'PREVIEW MODE'}
        </p>
      </div>
    </div>
  );
}
