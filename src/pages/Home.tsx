import { motion } from 'motion/react';
import { Code2, Terminal, ArrowRight, Zap, Shield, Cpu, Globe, BrainCircuit } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="min-h-full flex flex-col p-8 md:p-12">
      <div className="max-w-4xl mx-auto w-full pt-12">
        <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           className="space-y-6"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-black text-white text-[10px] font-bold tracking-widest uppercase rounded-full">
            <Zap className="w-3 h-3" /> WHITEBOX CORE V1.0
          </div>
          
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-tight">
            THE APEX <br />
            <span className="text-gray-300">AI SYSTEM</span>
          </h1>

          <p className="text-xl text-gray-500 max-w-xl leading-relaxed">
            Professional coding workspace, image generation cluster, and custom AI engineering environment. Build the future of intelligence.
          </p>

          <div className="flex flex-wrap gap-4 pt-4">
            <Link 
              to="/coding" 
              className="px-8 py-4 bg-black text-white font-bold rounded-2xl shadow-xl hover:shadow-black/20 transition-all flex items-center gap-3 group"
            >
              INITIALIZE WORKSPACE <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link 
              to="/explore" 
              className="px-8 py-4 bg-white border border-gray-200 text-black font-bold rounded-2xl hover:bg-gray-50 transition-all"
            >
              EXPLORE HUB
            </Link>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-24">
          {[
            { icon: Terminal, title: 'Code Synthesis', desc: 'Expert level code generation across 20+ languages.' },
            { icon: Cpu, title: 'AI Factory', desc: 'Engineer, test, and deploy custom AI agents with real-time preview.' },
            { icon: Globe, title: 'Neural Audio', desc: 'Synthesize high-fidelity speech and compose atmospheric tracks.' },
            { icon: BrainCircuit, title: 'Unified Brain', desc: 'Connect all AI modules into a single synchronized cognitive engine.' },
            { icon: Zap, title: 'Quick Chat', desc: 'Engage with a general-purpose neural cognitive assistant.' },
            { icon: Shield, title: 'Secure Keys', desc: 'Manage your personal API keys for enterprise-grade model access.' },
            { icon: Code2, title: 'Code Lab', desc: 'Full-featured collaborative workspace for complex logic.' }
          ].map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + (i * 0.1) }}
              className="p-8 bg-white rounded-[32px] border border-gray-100 shadow-sm hover:shadow-xl transition-all group"
            >
              <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-black group-hover:text-white transition-colors">
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg mb-2 uppercase tracking-tight">{feature.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed font-medium">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
