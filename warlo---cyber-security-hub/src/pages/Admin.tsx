import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  Newspaper, 
  BookOpen, 
  Plus, 
  Trash2, 
  ShieldAlert,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { User, NewsItem, Tutorial } from '../types';

export default function Admin() {
  const [activeTab, setActiveTab] = useState<'users' | 'news' | 'tutorials'>('users');
  const [users, setUsers] = useState<User[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [tutorials, setTutorials] = useState<Tutorial[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [newsForm, setNewsForm] = useState({ title: '', content: '', category: 'Breach', imageUrl: '' });
  const [tutForm, setTutForm] = useState({ title: '', description: '', content: '', level: 'Beginner', imageUrl: '' });

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    if (activeTab === 'users') {
      const res = await fetch('/api/admin/users');
      setUsers(await res.json());
    } else if (activeTab === 'news') {
      const res = await fetch('/api/news');
      setNews(await res.json());
    } else if (activeTab === 'tutorials') {
      const res = await fetch('/api/tutorials');
      setTutorials(await res.json());
    }
    setLoading(false);
  };

  const handleAddNews = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/news', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newsForm)
    });
    setNewsForm({ title: '', content: '', category: 'Breach', imageUrl: '' });
    fetchData();
  };

  const handleAddTutorial = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/tutorials', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(tutForm)
    });
    setTutForm({ title: '', description: '', content: '', level: 'Beginner', imageUrl: '' });
    fetchData();
  };

  const handleDelete = async (type: 'news' | 'tutorials', id: number) => {
    await fetch(`/api/${type}/${id}`, { method: 'DELETE' });
    fetchData();
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    await fetch(`/api/admin/users/${userId}/role`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: newRole })
    });
    fetchData();
  };

  return (
    <div className="pt-24 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-12">
        <h1 className="text-4xl font-black text-white uppercase italic tracking-tighter mb-8">
          Command <span className="text-emerald-500">Center</span>
        </h1>
        
        <div className="flex gap-4 border-b border-zinc-800">
          {[
            { id: 'users', label: 'Users', icon: Users },
            { id: 'news', label: 'News', icon: Newspaper },
            { id: 'tutorials', label: 'Tutorials', icon: BookOpen },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-bold uppercase tracking-widest transition-all border-b-2 ${
                activeTab === tab.id 
                  ? 'border-emerald-500 text-emerald-500 bg-emerald-500/5' 
                  : 'border-transparent text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'users' && (
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-zinc-900 border-b border-zinc-800">
                <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">User</th>
                <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Email</th>
                <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Role</th>
                <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Joined</th>
                <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {users.map(user => (
                <tr key={user.id} className="hover:bg-zinc-800/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img src={user.avatarUrl} className="w-8 h-8 rounded-full border border-zinc-700" />
                      <span className="text-sm font-bold text-white">{user.displayName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-zinc-400 font-mono">{user.email}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest ${
                      user.role === 'admin' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-zinc-800 text-zinc-400'
                    }`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-zinc-500">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => handleRoleChange(user.id, user.role === 'admin' ? 'user' : 'admin')}
                      className="text-xs font-bold text-emerald-500 hover:text-emerald-400 uppercase tracking-widest"
                    >
                      Toggle Role
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'news' && (
        <div className="space-y-8">
          <form onSubmit={handleAddNews} className="bg-zinc-900/50 border border-zinc-800 p-8 rounded-2xl">
            <h3 className="text-lg font-bold text-white mb-6 uppercase tracking-tight flex items-center gap-2">
              <Plus className="w-5 h-5 text-emerald-500" />
              Publish Intelligence Report
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <input
                type="text"
                placeholder="Title"
                required
                className="bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:border-emerald-500 outline-none transition-all"
                value={newsForm.title}
                onChange={e => setNewsForm({ ...newsForm, title: e.target.value })}
              />
              <select
                className="bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:border-emerald-500 outline-none transition-all"
                value={newsForm.category}
                onChange={e => setNewsForm({ ...newsForm, category: e.target.value })}
              >
                <option>Breach</option>
                <option>Vulnerability</option>
                <option>Malware</option>
                <option>Policy</option>
              </select>
              <input
                type="text"
                placeholder="Image URL"
                className="bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:border-emerald-500 outline-none transition-all"
                value={newsForm.imageUrl}
                onChange={e => setNewsForm({ ...newsForm, imageUrl: e.target.value })}
              />
            </div>
            <textarea
              placeholder="Content"
              required
              rows={4}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:border-emerald-500 outline-none transition-all mb-6"
              value={newsForm.content}
              onChange={e => setNewsForm({ ...newsForm, content: e.target.value })}
            />
            <button className="px-8 py-3 bg-emerald-500 text-black font-black uppercase tracking-widest rounded-lg hover:bg-emerald-400 transition-all">
              Broadcast Report
            </button>
          </form>

          <div className="grid grid-cols-1 gap-4">
            {news.map(item => (
              <div key={item.id} className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <img src={item.imageUrl || `https://picsum.photos/seed/${item.id}/100/100`} className="w-12 h-12 rounded-lg object-cover" />
                  <div>
                    <div className="text-sm font-bold text-white">{item.title}</div>
                    <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">{item.category} • {new Date(item.publishedAt).toLocaleDateString()}</div>
                  </div>
                </div>
                <button 
                  onClick={() => handleDelete('news', item.id)}
                  className="p-2 text-zinc-600 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'tutorials' && (
        <div className="space-y-8">
          <form onSubmit={handleAddTutorial} className="bg-zinc-900/50 border border-zinc-800 p-8 rounded-2xl">
            <h3 className="text-lg font-bold text-white mb-6 uppercase tracking-tight flex items-center gap-2">
              <Plus className="w-5 h-5 text-emerald-500" />
              Deploy New Academy Module
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <input
                type="text"
                placeholder="Title"
                required
                className="bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:border-emerald-500 outline-none transition-all"
                value={tutForm.title}
                onChange={e => setTutForm({ ...tutForm, title: e.target.value })}
              />
              <select
                className="bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:border-emerald-500 outline-none transition-all"
                value={tutForm.level}
                onChange={e => setTutForm({ ...tutForm, level: e.target.value as any })}
              >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
              <input
                type="text"
                placeholder="Image URL"
                className="bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:border-emerald-500 outline-none transition-all"
                value={tutForm.imageUrl}
                onChange={e => setTutForm({ ...tutForm, imageUrl: e.target.value })}
              />
              <input
                type="text"
                placeholder="Short Description"
                required
                className="bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:border-emerald-500 outline-none transition-all"
                value={tutForm.description}
                onChange={e => setTutForm({ ...tutForm, description: e.target.value })}
              />
            </div>
            <textarea
              placeholder="Full Content (Markdown supported)"
              required
              rows={4}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:border-emerald-500 outline-none transition-all mb-6"
              value={tutForm.content}
              onChange={e => setTutForm({ ...tutForm, content: e.target.value })}
            />
            <button className="px-8 py-3 bg-emerald-500 text-black font-black uppercase tracking-widest rounded-lg hover:bg-emerald-400 transition-all">
              Initialize Module
            </button>
          </form>

          <div className="grid grid-cols-1 gap-4">
            {tutorials.map(tut => (
              <div key={tut.id} className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <img src={tut.imageUrl || `https://picsum.photos/seed/tut-${tut.id}/100/100`} className="w-12 h-12 rounded-lg object-cover" />
                  <div>
                    <div className="text-sm font-bold text-white">{tut.title}</div>
                    <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">{tut.level} • {new Date(tut.createdAt).toLocaleDateString()}</div>
                  </div>
                </div>
                <button 
                  onClick={() => handleDelete('tutorials', tut.id)}
                  className="p-2 text-zinc-600 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
