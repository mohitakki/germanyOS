import React, { useState } from 'react';
import type { RAGResource } from '../types';
import { Database, Search, ShieldCheck } from 'lucide-react';

interface KnowledgeBaseProps {
  resources: RAGResource[];
}

export const KnowledgeBase: React.FC<KnowledgeBaseProps> = ({ resources }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const categories = ['All', 'Goethe', 'DW Learn', 'Visa Document', 'Interview Notes'];

  const filtered = resources.filter((res) => {
    const matchesCat = categoryFilter === 'All' || res.category === categoryFilter;
    const matchesSearch = res.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          res.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-emerald-400">
            <Database className="w-4 h-4" />
            <span>MODULE 8: RAG KNOWLEDGE BASE</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight mt-0.5">Trusted German Resources & Index</h2>
          <p className="text-xs text-slate-400">Every AI response is grounded strictly in Goethe, DW Learn, & official visa documents.</p>
        </div>

        <div className="flex items-center space-x-1.5 bg-emerald-950/40 border border-emerald-500/30 px-3 py-1.5 rounded-xl text-emerald-400 text-xs font-bold shrink-0">
          <ShieldCheck className="w-4 h-4" />
          <span>Strict Citation Mode</span>
        </div>
      </div>

      {/* Search & Category Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search trusted German grammar rules, visa points, tech terms..."
            className="w-full bg-slate-950 border border-slate-800 text-slate-100 text-xs md:text-sm rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:border-emerald-500/50 min-h-[44px]"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-1 touch-pan-x">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium shrink-0 transition-all min-h-[44px] flex items-center justify-center ${
                categoryFilter === cat
                  ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 font-semibold'
                  : 'glass-card text-slate-400 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Resource Card Grid (iPad 2-col) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((res) => (
          <div key={res.id} className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-900 text-emerald-400 border border-emerald-500/20">
                {res.category}
              </span>
              <ShieldCheck className="w-4 h-4 text-slate-500" />
            </div>

            <h3 className="text-sm font-bold text-white tracking-tight">{res.title}</h3>
            <p className="text-xs text-slate-400 leading-relaxed bg-slate-950 p-3.5 rounded-xl border border-slate-900 font-mono">
              "{res.excerpt}"
            </p>

            <div className="flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-800/80 pt-2.5">
              <span>Verified Source</span>
              <span className="text-emerald-400 font-medium">Index Token: #{res.id}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
