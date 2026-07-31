import React, { useEffect, useState } from 'react';
import type { RAGResource } from '../types';
import { queryRAGKnowledgeBase } from '../services/aiService';
import { Database, Search, ShieldCheck, Loader2, Sparkles } from 'lucide-react';

interface KnowledgeBaseProps {
  resources: RAGResource[];
}

interface RAGHit {
  id?: string;
  title: string;
  category: string;
  content?: string;
  excerpt?: string;
  score?: number;
}

export const KnowledgeBase: React.FC<KnowledgeBaseProps> = ({ resources }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [ragHits, setRagHits] = useState<RAGHit[]>([]);
  const [searching, setSearching] = useState(false);
  const [usedLiveSearch, setUsedLiveSearch] = useState(false);

  const categories = ['All', 'Goethe', 'DW Learn', 'Visa Document', 'Interview Notes'];

  useEffect(() => {
    if (!searchQuery.trim()) {
      setRagHits([]);
      setUsedLiveSearch(false);
      return;
    }

    const handle = window.setTimeout(async () => {
      setSearching(true);
      const res = await queryRAGKnowledgeBase(searchQuery.trim());
      const results = (res?.results || []) as RAGHit[];
      setRagHits(results);
      setUsedLiveSearch(results.length > 0);
      setSearching(false);
    }, 350);

    return () => window.clearTimeout(handle);
  }, [searchQuery]);

  const localFiltered = resources.filter((res) => {
    const matchesCat = categoryFilter === 'All' || res.category === categoryFilter;
    const matchesSearch =
      !searchQuery.trim() ||
      res.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const displayItems: RAGHit[] =
    usedLiveSearch && searchQuery.trim()
      ? ragHits
          .filter((h) => categoryFilter === 'All' || h.category === categoryFilter)
          .map((h) => ({
            ...h,
            excerpt: h.excerpt || h.content || '',
          }))
      : localFiltered;

  return (
    <div className="space-y-6">
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-emerald-400">
            <Database className="w-4 h-4" />
            <span>MODULE 8: RAG KNOWLEDGE BASE</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight mt-0.5">Trusted German Resources & Index</h2>
          <p className="text-xs text-slate-400">Live TF-IDF search over Goethe, DW Learn, and visa documents via the API.</p>
        </div>

        <div className="flex items-center space-x-1.5 bg-emerald-950/40 border border-emerald-500/30 px-3 py-1.5 rounded-xl text-emerald-400 text-xs font-bold shrink-0">
          <ShieldCheck className="w-4 h-4" />
          <span>{usedLiveSearch ? 'Live RAG' : 'Indexed Catalog'}</span>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search trusted German grammar rules, visa points, tech terms..."
            className="w-full bg-slate-950 border border-slate-800 text-slate-100 text-xs md:text-sm rounded-xl pl-10 pr-10 py-3 focus:outline-none focus:border-emerald-500/50 min-h-[44px]"
          />
          {searching && (
            <Loader2 className="w-4 h-4 text-emerald-400 absolute right-3.5 top-3.5 animate-spin" />
          )}
        </div>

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

      {displayItems.length === 0 ? (
        <div className="glass-panel p-8 rounded-2xl border border-slate-800 text-center text-sm text-slate-400">
          No matching resources. Try a broader query like “Chancenkarte” or “Verb”.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {displayItems.map((res, idx) => (
            <div key={res.id || `${res.title}-${idx}`} className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-900 text-emerald-400 border border-emerald-500/20">
                  {res.category}
                </span>
                {typeof res.score === 'number' ? (
                  <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    {(res.score * 100).toFixed(0)}% match
                  </span>
                ) : (
                  <ShieldCheck className="w-4 h-4 text-slate-500" />
                )}
              </div>

              <h3 className="text-sm font-bold text-white tracking-tight">{res.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed bg-slate-950 p-3.5 rounded-xl border border-slate-900 font-mono">
                "{res.excerpt || res.content}"
              </p>

              <div className="flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-800/80 pt-2.5">
                <span>Verified Source</span>
                <span className="text-emerald-400 font-medium">Index Token: #{res.id || idx + 1}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
