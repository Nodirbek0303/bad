import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Calendar, User as UserIcon, Tag, ExternalLink } from 'lucide-react';
import { NewsItem } from '../types';

export default function News() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/news')
      .then(res => res.json())
      .then(data => {
        setNews(data);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="pt-32 flex justify-center">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="pt-24 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-end justify-between mb-12">
        <div>
          <h1 className="text-4xl font-black text-white uppercase italic tracking-tighter">
            Cyber <span className="text-emerald-500">Intelligence</span>
          </h1>
          <p className="text-zinc-500 mt-2">Latest security breaches, zero-days, and industry updates.</p>
        </div>
        <div className="hidden md:block text-right">
          <div className="text-xs font-bold text-zinc-600 uppercase tracking-widest">Last Updated</div>
          <div className="text-sm font-mono text-emerald-500">
            {new Date().toLocaleTimeString()}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {news.map((item, idx) => (
          <motion.article
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="group bg-zinc-900/50 border border-zinc-800 rounded-2xl overflow-hidden hover:border-emerald-500/30 transition-all flex flex-col"
          >
            <div className="aspect-video relative overflow-hidden">
              <img 
                src={item.imageUrl || `https://picsum.photos/seed/${item.id}/800/450`} 
                alt={item.title}
                className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-4 left-4">
                <span className="px-2 py-1 bg-emerald-500 text-black text-[10px] font-black uppercase tracking-widest rounded">
                  {item.category}
                </span>
              </div>
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <div className="flex items-center gap-4 text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-4">
                <div className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(item.publishedAt).toLocaleDateString()}
                </div>
                <div className="flex items-center gap-1">
                  <UserIcon className="w-3 h-3" />
                  {item.authorName}
                </div>
              </div>
              <h2 className="text-xl font-bold text-white mb-4 group-hover:text-emerald-500 transition-colors leading-tight">
                {item.title}
              </h2>
              <p className="text-zinc-500 text-sm line-clamp-3 mb-6 flex-1">
                {item.content}
              </p>
              <button className="flex items-center gap-2 text-xs font-black text-emerald-500 uppercase tracking-widest group-hover:gap-3 transition-all">
                Read Full Report
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.article>
        ))}
      </div>

      {news.length === 0 && (
        <div className="text-center py-20 bg-zinc-900/30 rounded-3xl border border-dashed border-zinc-800">
          <Shield className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
          <p className="text-zinc-500 font-medium">No intelligence reports available at this time.</p>
        </div>
      )}
    </div>
  );
}

function ArrowRight({ className }: { className?: string }) {
  return (
    <svg 
      className={className} 
      fill="none" 
      viewBox="0 0 24 24" 
      stroke="currentColor"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
    </svg>
  );
}

function Shield({ className }: { className?: string }) {
  return (
    <svg 
      className={className} 
      fill="none" 
      viewBox="0 0 24 24" 
      stroke="currentColor"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  );
}
