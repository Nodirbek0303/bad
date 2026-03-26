import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { BookOpen, Clock, BarChart, Play, ChevronRight } from 'lucide-react';
import { Tutorial } from '../types';

export default function Tutorials() {
  const [tutorials, setTutorials] = useState<Tutorial[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/tutorials')
      .then(res => res.json())
      .then(data => {
        setTutorials(data);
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
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
        <div>
          <h1 className="text-4xl font-black text-white uppercase italic tracking-tighter">
            Academy <span className="text-emerald-500">Modules</span>
          </h1>
          <p className="text-zinc-500 mt-2">Structured learning paths for offensive and defensive security.</p>
        </div>
        <div className="flex gap-2">
          {['All', 'Beginner', 'Intermediate', 'Advanced'].map(level => (
            <button
              key={level}
              className="px-4 py-2 bg-zinc-900 border border-zinc-800 text-zinc-400 text-xs font-bold uppercase tracking-widest rounded-lg hover:border-emerald-500/50 hover:text-white transition-all"
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {tutorials.map((tutorial, idx) => (
          <motion.div
            key={tutorial.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="group bg-zinc-900/50 border border-zinc-800 rounded-2xl overflow-hidden hover:border-emerald-500/30 transition-all flex flex-col md:flex-row"
          >
            <div className="w-full md:w-72 aspect-video md:aspect-square relative overflow-hidden">
              <img 
                src={tutorial.imageUrl || `https://picsum.photos/seed/tut-${tutorial.id}/400/400`} 
                alt={tutorial.title}
                className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center text-black">
                  <Play className="w-6 h-6 fill-current" />
                </div>
              </div>
            </div>
            <div className="p-8 flex-1 flex flex-col justify-center">
              <div className="flex flex-wrap items-center gap-6 text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-4">
                <div className="flex items-center gap-2">
                  <BarChart className="w-4 h-4 text-emerald-500" />
                  Level: <span className="text-white">{tutorial.level}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-emerald-500" />
                  Est. Time: <span className="text-white">45 mins</span>
                </div>
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-emerald-500" />
                  Lessons: <span className="text-white">12</span>
                </div>
              </div>
              <h2 className="text-2xl font-bold text-white mb-4 group-hover:text-emerald-500 transition-colors">
                {tutorial.title}
              </h2>
              <p className="text-zinc-500 text-sm mb-8 max-w-2xl">
                {tutorial.description}
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-zinc-800 rounded-full border border-zinc-700" />
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                    Instructor: {tutorial.authorName}
                  </span>
                </div>
                <button className="flex items-center gap-2 text-xs font-black text-emerald-500 uppercase tracking-widest group-hover:translate-x-2 transition-transform">
                  Start Module
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {tutorials.length === 0 && (
        <div className="text-center py-20 bg-zinc-900/30 rounded-3xl border border-dashed border-zinc-800">
          <BookOpen className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
          <p className="text-zinc-500 font-medium">Academy modules are currently being updated.</p>
        </div>
      )}
    </div>
  );
}
