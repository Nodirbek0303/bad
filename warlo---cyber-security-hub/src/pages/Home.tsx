import React from 'react';
import { Shield, ArrowRight, Terminal, Lock, Globe, Cpu } from 'lucide-react';
import { motion } from 'motion/react';

interface HomeProps {
  onExplore: (page: string) => void;
}

export default function Home({ onExplore }: HomeProps) {
  const features = [
    {
      icon: Lock,
      title: 'Encryption',
      desc: 'Latest breakthroughs in cryptographic standards and vulnerabilities.'
    },
    {
      icon: Globe,
      title: 'Network Security',
      desc: 'Real-time monitoring techniques and firewall configuration guides.'
    },
    {
      icon: Cpu,
      title: 'Hardware Hacking',
      desc: 'Exploring the physical layer of security and IoT vulnerabilities.'
    }
  ];

  return (
    <div className="pt-20">
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(16,185,129,0.1),transparent_50%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-bold uppercase tracking-widest mb-8"
            >
              <Terminal className="w-4 h-4" />
              System Status: Operational
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-5xl md:text-7xl font-black tracking-tighter text-white uppercase italic mb-6"
            >
              Master the <span className="text-emerald-500">Cyber</span> Frontier
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="max-w-2xl mx-auto text-zinc-400 text-lg mb-10"
            >
              Warlo is your premier source for cutting-edge cybersecurity news, 
              in-depth technical tutorials, and a community of elite security researchers.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-wrap justify-center gap-4"
            >
              <button
                onClick={() => onExplore('news')}
                className="px-8 py-4 bg-emerald-500 text-black font-black uppercase tracking-tighter rounded-lg hover:bg-emerald-400 transition-all hover:scale-105 flex items-center gap-2"
              >
                Latest News
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                onClick={() => onExplore('tutorials')}
                className="px-8 py-4 bg-zinc-900 text-white font-black uppercase tracking-tighter rounded-lg border border-zinc-800 hover:bg-zinc-800 transition-all"
              >
                Start Learning
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 border-t border-zinc-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * idx }}
                className="p-8 bg-zinc-900/50 border border-zinc-800 rounded-2xl hover:border-emerald-500/30 transition-colors group"
              >
                <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-emerald-500/20 transition-colors">
                  <feature.icon className="w-6 h-6 text-emerald-500" />
                </div>
                <h3 className="text-xl font-bold text-white mb-4 uppercase tracking-tight">{feature.title}</h3>
                <p className="text-zinc-500 text-sm leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-zinc-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { label: 'Active Threats', value: '1,284' },
              { label: 'Tutorials', value: '150+' },
              { label: 'Researchers', value: '5.2k' },
              { label: 'Uptime', value: '99.9%' }
            ].map((stat) => (
              <div key={stat.label}>
                <div className="text-3xl font-black text-emerald-500 mb-1 font-mono">{stat.value}</div>
                <div className="text-xs text-zinc-500 uppercase tracking-widest font-bold">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
