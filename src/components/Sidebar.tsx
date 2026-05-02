import { useLocation, Link } from 'react-router-dom';
import { 
  Code2, 
  Image as ImageIcon, 
  FlaskConical, 
  Settings, 
  ChevronRight, 
  LayoutDashboard,
  Bug,
  MessageSquare,
  Music,
  Globe,
  LogOut,
  User as UserIcon,
  X,
  Menu,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { loginWithGoogle, logout } from '../lib/firebase';
import { useAuth } from '../hooks/useAuth';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: MessageSquare, label: 'General Chat', path: '/chat' },
  { icon: Code2, label: 'Coding Lab', path: '/coding' },
  { icon: Bug, label: 'Code Fixer', path: '/fixer' },
  { icon: ImageIcon, label: 'Image Studio', path: '/images' },
  { icon: FlaskConical, label: 'AI Factory', path: '/lab' },
  { icon: Music, label: 'Audio Lab', path: '/audio' },
  { icon: Zap, label: 'Redeem Center', path: '/redeem' },
  { icon: Globe, label: 'Explore Hub', path: '/explore' },
  { icon: Settings, label: 'Settings', path: '/settings' },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const location = useLocation();
  const { user } = useAuth();

  const sidebarContent = (
    <div className="flex flex-col w-64 bg-white border-r border-gray-100 h-full shadow-2xl md:shadow-none relative">
      <button 
        onClick={onClose}
        className="md:hidden absolute top-6 right-4 p-2 text-gray-400 hover:text-black transition-colors"
      >
        <X className="w-6 h-6" />
      </button>

      <div className="p-6">
        <Link to="/" onClick={onClose} className="flex items-center gap-2 group">
          <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center transition-transform group-hover:scale-105">
            <div className="w-5 h-5 bg-white rounded-sm" />
          </div>
          <div>
            <h1 className="font-bold text-xl tracking-tight text-gray-900">WHITEBOX</h1>
            <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold -mt-1 underline decoration-black/10">Engineered AI</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                isActive 
                  ? 'bg-black text-white shadow-md' 
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <item.icon className={`w-5 h-5 ${isActive ? 'text-white' : 'group-hover:text-black'}`} />
              <span className="font-medium text-sm">{item.label}</span>
              {isActive && (
                <motion.div layoutId="active" className="ml-auto">
                  <ChevronRight className="w-4 h-4 text-white/50" />
                </motion.div>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-100">
        {user ? (
          <div className="flex items-center gap-3 p-2 bg-gray-50 rounded-xl">
            <img src={user.photoURL || ''} alt="User" className="w-8 h-8 rounded-full border border-white shadow-sm" referrerPolicy="no-referrer" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-bold text-gray-900 truncate">{user.displayName}</p>
                {/* Premium Badge */}
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.6)] animate-pulse" title="Neural Sync Active" />
              </div>
              <button 
                onClick={logout}
                className="text-[10px] text-gray-400 hover:text-red-500 font-bold flex items-center gap-1 transition-colors"
              >
                <LogOut className="w-3 h-3" /> SIGN OUT
              </button>
            </div>
          </div>
        ) : (
          <button 
            onClick={loginWithGoogle}
            className="w-full flex items-center justify-center gap-2 py-3 bg-black text-white rounded-xl text-sm font-bold shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 active:translate-y-0"
          >
            <UserIcon className="w-4 h-4" /> LOGIN
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar Container */}
      <div className={`fixed inset-y-0 left-0 z-50 md:relative md:z-auto transition-transform duration-300 transform ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        {sidebarContent}
      </div>
    </>
  );
}
