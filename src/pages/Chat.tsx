import { useState, useRef, useEffect } from 'react';
import { Send, MessageSquare, Loader2, User, Bot, Plus, Trash2, History, ChevronLeft, ChevronRight } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import { generateText } from '../lib/gemini';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, doc, deleteDoc } from 'firebase/firestore';
import { useAuth } from '../hooks/useAuth';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: any;
}

export default function Chat() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<ChatSession[]>([]);
  const [showHistory, setShowHistory] = useState(true);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, `users/${user.uid}/chats`),
      orderBy('updatedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as ChatSession[];
      setHistory(docs);
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage: Message = { role: 'user', content: input };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      const response = await generateText(input, "Anda adalah Whitebox AI, asisten cerdas yang ramah, berwawasan luas, dan sangat mahir dalam Bahasa Indonesia. Bantu pengguna dengan solusi terbaik.");
      const botMessage: Message = { role: 'assistant', content: response || 'Maaf, saya tidak bisa memproses permintaan tersebut.' };
      const finalMessages = [...newMessages, botMessage];
      setMessages(finalMessages);

      if (user) {
        await addDoc(collection(db, `users/${user.uid}/chats`), {
          type: 'general',
          title: input.slice(0, 40),
          messages: finalMessages,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: 'Koneksi neural terputus. Silakan coba lagi.' }]);
    } finally {
      setLoading(false);
    }
  };

  const loadSession = (session: ChatSession) => {
    setMessages(session.messages);
    setActiveSessionId(session.id);
  };

  const deleteSession = async (e: React.MouseEvent, sessionId: string) => {
    e.stopPropagation();
    if (!user) return;
    try {
      await deleteDoc(doc(db, `users/${user.uid}/chats`, sessionId));
      if (activeSessionId === sessionId) {
        clearChat();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setActiveSessionId(null);
  };

  return (
    <div className="flex h-full bg-[#FAFAFA] overflow-hidden">
      {/* History Sidebar */}
      <AnimatePresence>
        {showHistory && (
          <motion.div 
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 300, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="h-full bg-white border-r border-gray-100 flex flex-col shrink-0 overflow-hidden"
          >
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-black" />
                <h3 className="font-black text-xs tracking-widest uppercase">Riwayat</h3>
              </div>
              <button 
                onClick={clearChat}
                className="p-2 hover:bg-gray-50 rounded-xl transition-all"
                title="Percakapan Baru"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2 no-scrollbar">
              {history.length === 0 ? (
                <div className="text-center py-10 opacity-30">
                  <p className="text-[10px] font-bold uppercase tracking-widest leading-relaxed">Belum ada jiwa tersimpan</p>
                </div>
              ) : (
                history.map((session) => (
                  <div
                    key={session.id}
                    onClick={() => loadSession(session)}
                    className={`group relative p-4 rounded-2xl cursor-pointer transition-all border-2 ${
                      activeSessionId === session.id 
                        ? 'border-black bg-gray-50' 
                        : 'border-transparent hover:bg-gray-50'
                    }`}
                  >
                    <p className="text-xs font-bold truncate pr-6 capitalize">{session.title || 'Percakapan Tanpa Judul'}</p>
                    <p className="text-[9px] text-gray-400 font-bold mt-1 uppercase">
                      {session.updatedAt?.toDate ? session.updatedAt.toDate().toLocaleDateString('id-ID') : 'Baru saja'}
                    </p>
                    <button 
                      onClick={(e) => deleteSession(e, session.id)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col relative">
        <header className="px-6 py-4 bg-white border-b border-gray-100 flex items-center justify-between sticky top-0 z-10 transition-all">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setShowHistory(!showHistory)}
              className="p-2 hover:bg-gray-50 rounded-xl transition-all text-gray-400 hover:text-black"
            >
              {showHistory ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
            </button>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-black rounded-xl border border-white/10">
                <MessageSquare className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="font-black text-sm tracking-tight uppercase">Whitebox AI Chat</h2>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Sinkronisasi Neural Aktif</p>
              </div>
            </div>
          </div>
          <button 
            onClick={clearChat}
            className="px-4 py-2 text-[10px] font-black tracking-widest text-black hover:bg-gray-50 border-2 border-gray-100 rounded-xl transition-all uppercase"
          >
            Bersihkan
          </button>
        </header>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
               <div className="w-20 h-20 bg-gray-100 rounded-3xl flex items-center justify-center mb-6">
                  <Bot className="w-10 h-10 text-gray-300" />
               </div>
               <h3 className="text-2xl font-black text-gray-900 tracking-tight">Apa yang bisa saya bantu?</h3>
               <p className="text-sm text-gray-500 max-w-xs mt-2">Whitebox AI siap membantu Anda dalam bertanya, brainstorming, dan menyelesaikan tugas harian Anda dalam Bahasa Indonesia.</p>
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
                <div className={`flex gap-3 md:gap-4 max-w-[90%] md:max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border border-black/5 ${
                    msg.role === 'user' ? 'bg-gray-100' : 'bg-black text-white shadow-lg shadow-black/10'
                  }`}>
                    {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>
                  <div className={`p-4 md:p-5 rounded-2xl md:rounded-[24px] shadow-sm ${
                    msg.role === 'user' ? 'bg-black text-white' : 'bg-white border border-gray-100'
                  }`}>
                    <div className="prose prose-sm max-w-none prose-p:leading-relaxed">
                       <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {loading && (
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-xl bg-black text-white flex items-center justify-center shadow-lg shadow-black/10">
                <Loader2 className="w-4 h-4 animate-spin" />
              </div>
              <div className="p-4 rounded-2xl bg-white border border-gray-100 shadow-sm flex items-center gap-2">
                 <span className="w-1.5 h-1.5 bg-black/20 rounded-full animate-bounce [animation-delay:-0.3s]" />
                 <span className="w-1.5 h-1.5 bg-black/20 rounded-full animate-bounce [animation-delay:-0.15s]" />
                 <span className="w-1.5 h-1.5 bg-black/20 rounded-full animate-bounce" />
              </div>
            </div>
          )}
        </div>

        <div className="p-4 md:p-8 bg-[#FAFAFA] border-t border-gray-100/50">
          <div className="max-w-4xl mx-auto relative group">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
              placeholder="Ketik pesan Anda..."
              className="w-full bg-white border-2 border-gray-100 rounded-[24px] px-6 py-4 pr-16 focus:outline-none focus:border-black focus:ring-4 focus:ring-black/5 transition-all resize-none min-h-[60px] shadow-sm text-sm"
              rows={1}
              disabled={loading}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || loading}
              className="absolute right-3 top-3 p-3 bg-black text-white rounded-xl hover:scale-105 active:scale-95 disabled:opacity-30 disabled:scale-100 transition-all shadow-xl"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
