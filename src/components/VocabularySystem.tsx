import React, { useState } from 'react';
import type { VocabWord } from '../types';
import { speakGerman } from '../services/voiceService';
import { BookMarked, Volume2, CheckCircle2, RotateCw, Filter, RefreshCw } from 'lucide-react';

interface VocabularySystemProps {
  vocabList: VocabWord[];
  onToggleMastered: (id: string) => void;
}

export const VocabularySystem: React.FC<VocabularySystemProps> = ({ vocabList, onToggleMastered }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [flippedCardId, setFlippedCardId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const categories = ['All', 'Technology', 'Office', 'Interview', 'Housing', 'Healthcare', 'Daily Life'];

  const filteredList = selectedCategory === 'All' 
    ? vocabList 
    : vocabList.filter(v => v.category === selectedCategory);

  const masteredCount = vocabList.filter(v => v.mastered).length;

  const speak = async (text: string, id: string) => {
    setSpeakingId(id);
    try {
      await speakGerman(text);
    } finally {
      setSpeakingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-emerald-400">
            <BookMarked className="w-4 h-4" />
            <span>MODULE 4: VOCABULARY SYSTEM</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight mt-0.5">Spaced Repetition & Daily Words</h2>
          <p className="text-xs text-slate-400">Target: 15 High-impact words per day for German tech work environments.</p>
        </div>

        <div className="flex items-center space-x-3 bg-slate-950 p-2.5 rounded-xl border border-slate-800 shrink-0">
          <div className="text-right px-2">
            <div className="text-[10px] text-slate-400">Mastered Progress</div>
            <div className="text-sm font-bold text-emerald-400">{masteredCount} / {vocabList.length} Words</div>
          </div>
          <div className="w-16 bg-slate-800 h-2 rounded-full overflow-hidden">
            <div 
              className="bg-emerald-500 h-full transition-all duration-500" 
              style={{ width: `${Math.round((masteredCount / (vocabList.length || 1)) * 100)}%` }} 
            />
          </div>
        </div>
      </div>

      {/* Category Filter Bar */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2 touch-pan-x">
        <Filter className="w-4 h-4 text-slate-500 shrink-0" />
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium shrink-0 transition-all min-h-[44px] flex items-center justify-center ${
              selectedCategory === cat
                ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 font-semibold'
                : 'glass-card text-slate-400 hover:text-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Vocabulary Flashcard Grid (iPad 2-col, Desktop 3-col) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredList.map((word) => {
          const isFlipped = flippedCardId === word.id;
          return (
            <div
              key={word.id}
              onClick={() => setFlippedCardId(isFlipped ? null : word.id)}
              className={`glass-panel p-5 rounded-2xl border transition-all cursor-pointer relative min-h-[200px] flex flex-col justify-between active:scale-[0.99] ${
                word.mastered
                  ? 'border-emerald-500/30 bg-emerald-950/10'
                  : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              {/* Top Row: Category & Mastered Toggle */}
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-900 text-slate-300">
                  {word.category}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleMastered(word.id);
                  }}
                  className={`flex items-center space-x-1 text-[11px] font-bold px-2.5 py-1 rounded-lg transition-colors min-h-[36px] ${
                    word.mastered ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30' : 'bg-slate-900 text-slate-500 hover:text-slate-300'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{word.mastered ? 'Mastered' : 'Mark Mastered'}</span>
                </button>
              </div>

              {/* Card Face Content */}
              {!isFlipped ? (
                <div className="my-3 space-y-1">
                  <div className="flex items-baseline space-x-2">
                    {word.article && (
                      <span className="text-xs font-semibold text-emerald-400">{word.article}</span>
                    )}
                    <h3 className="text-xl font-bold text-white tracking-tight">{word.german}</h3>
                  </div>
                  {word.plural && (
                    <p className="text-[11px] text-slate-400">Plural: {word.plural}</p>
                  )}
                  <p className="text-xs text-slate-300 pt-2 font-medium">Click to flip for English & Example</p>
                </div>
              ) : (
                <div className="my-3 space-y-2 text-xs">
                  <div className="font-bold text-emerald-400 text-sm">{word.english}</div>
                  <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-900 space-y-1 text-[11px]">
                    <p className="text-slate-200 font-medium">🇩🇪 {word.exampleGerman}</p>
                    <p className="text-slate-400 italic">🇬🇧 {word.exampleEnglish}</p>
                  </div>
                </div>
              )}

              {/* Bottom Control Bar */}
              <div className="flex items-center justify-between border-t border-slate-800/80 pt-2.5 text-[11px] text-slate-400">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    void speak(`${word.article || ''} ${word.german}`.trim(), word.id);
                  }}
                  disabled={speakingId === word.id}
                  className="flex items-center space-x-1.5 text-slate-400 hover:text-emerald-400 min-h-[36px] px-1 disabled:opacity-50"
                >
                  {speakingId === word.id ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                  <span>Audio</span>
                </button>

                <div className="flex items-center space-x-1 text-slate-500">
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>{isFlipped ? 'Show Front' : 'Flip'}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
