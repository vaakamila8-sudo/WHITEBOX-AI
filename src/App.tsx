import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Menu } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import Chat from './pages/Chat';
import CodingLab from './pages/CodingLab';
import CodeFixer from './pages/CodeFixer';
import ImageStudio from './pages/ImageStudio';
import AudioLab from './pages/AudioLab';
import Redeem from './pages/Redeem';
import AIFactory from './pages/AIFactory';
import Settings from './pages/Settings';
import Explore from './pages/Explore';
import { AuthProvider } from './hooks/useAuth';

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <AuthProvider>
      <div className="flex h-screen bg-gray-50 text-gray-900 font-sans overflow-hidden">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        
        <main className="flex-1 overflow-auto bg-[#FAFAFA] relative flex flex-col">
          {/* Mobile Header */}
          <div className="md:hidden flex items-center justify-between p-4 bg-white border-b border-gray-100 z-30 sticky top-0">
             <button 
               onClick={() => setSidebarOpen(true)}
               className="p-2 -ml-2 text-gray-500 hover:text-black transition-colors"
             >
               <Menu className="w-6 h-6" />
             </button>
             <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-black rounded-lg flex items-center justify-center">
                  <div className="w-2.5 h-2.5 bg-white rounded-[2px]" />
                </div>
                <span className="font-black text-sm tracking-tighter">WHITEBOX</span>
             </div>
             <div className="w-6" /> {/* Spacer */}
          </div>

          <div className="flex-1 overflow-auto">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/chat" element={<Chat />} />
              <Route path="/coding" element={<CodingLab />} />
              <Route path="/fixer" element={<CodeFixer />} />
              <Route path="/images" element={<ImageStudio />} />
              <Route path="/audio" element={<AudioLab />} />
              <Route path="/redeem" element={<Redeem />} />
              <Route path="/lab" element={<AIFactory />} />
              <Route path="/explore" element={<Explore />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </div>
        </main>
      </div>
    </AuthProvider>
  );
}
