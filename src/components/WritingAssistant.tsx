import React, { useState } from 'react';
import type { WritingCorrectionResponse } from '../services/aiService';
import { correctGermanText } from '../services/aiService';
import { PenTool, Sparkles, Copy, FileText, RefreshCw } from 'lucide-react';

export const WritingAssistant: React.FC = () => {
  const [docType, setDocType] = useState<'email' | 'cover_letter' | 'cv_bullet' | 'application'>('cover_letter');
  const [rawText, setRawText] = useState(
    'Ich habe 5 Jahre Erfahrung als Senior Backend Entwickler. Ich will in Deutschland arbeiten weil Berlin ein toller Tech Hub ist.'
  );
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<WritingCorrectionResponse | null>(null);

  const docTypes: { id: 'email' | 'cover_letter' | 'cv_bullet' | 'application'; label: string }[] = [
    { id: 'cover_letter', label: '📄 Cover Letter (Anschreiben)' },
    { id: 'email', label: '✉️ Professional Email' },
    { id: 'cv_bullet', label: '📋 CV Lebenslauf Bullet' },
    { id: 'application', label: '📝 Visa / Ausländerbehörde Text' },
  ];

  const handleCorrect = async () => {
    if (!rawText.trim() || loading) return;
    setLoading(true);
    const res = await correctGermanText(rawText, docType);
    setResult(res);
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-emerald-400">
            <PenTool className="w-4 h-4" />
            <span>MODULE 6: AI WRITING ASSISTANT</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight mt-0.5">German Business Writing & Anschreiben</h2>
          <p className="text-xs text-slate-400">Correct grammar, rewrite naturally, and generate formal German applications.</p>
        </div>
      </div>

      {/* Main Grid: Input Editor vs Result Card (iPad 2-col) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Column: Input Editor */}
        <div className="glass-panel p-5 md:p-6 rounded-2xl border border-slate-800 space-y-4">
          {/* Document Type Switcher */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Document Type</label>
            <div className="grid grid-cols-2 gap-2">
              {docTypes.map((dt) => (
                <button
                  key={dt.id}
                  onClick={() => setDocType(dt.id)}
                  className={`p-3 rounded-xl text-xs font-medium border transition-all text-left min-h-[48px] flex items-center ${
                    docType === dt.id
                      ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300 font-semibold'
                      : 'glass-card border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {dt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Text Area */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Your Draft German Text</label>
            <textarea
              rows={8}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste or type your German draft here..."
              className="w-full bg-slate-950 border border-slate-800 text-slate-100 text-xs md:text-sm rounded-xl p-4 focus:outline-none focus:border-emerald-500/50 font-mono leading-relaxed touch-pan-y"
            />
          </div>

          <button
            onClick={handleCorrect}
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs md:text-sm flex items-center justify-center space-x-2 transition-all disabled:opacity-50 min-h-[48px]"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Polishing German & Checking Grammar...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Correct & Rewrite in Professional German</span>
              </>
            )}
          </button>
        </div>

        {/* Right Column: AI Output */}
        <div className="glass-panel p-5 md:p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <FileText className="w-4 h-4 text-emerald-400" />
              <span>Corrected & Formal Version</span>
            </h3>
            {result && (
              <span className="text-xs font-bold text-emerald-400 bg-emerald-950 border border-emerald-500/30 px-2.5 py-1 rounded-lg">
                Score: {result.grammarScore}%
              </span>
            )}
          </div>

          {result ? (
            <div className="space-y-4 text-xs">
              {/* Corrected Text Box */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="text-[10px] uppercase font-bold text-emerald-400">Natural German Output:</div>
                <p className="text-slate-100 font-mono leading-relaxed">{result.correctedText}</p>
                <button
                  onClick={() => navigator.clipboard.writeText(result.correctedText)}
                  className="text-[11px] text-slate-400 hover:text-white flex items-center space-x-1 border border-slate-800 px-2.5 py-1.5 rounded-lg bg-slate-900 min-h-[36px]"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Corrected Text</span>
                </button>
              </div>

              {/* Formal Business Version */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="text-[10px] uppercase font-bold text-blue-400">Formal Business / Application Format:</div>
                <p className="text-slate-300 font-mono text-[11px] leading-relaxed whitespace-pre-wrap">{result.formalVersion}</p>
              </div>

              {/* Corrections List */}
              <div className="space-y-2">
                <div className="font-bold text-slate-300">Detailed Rule Explanations:</div>
                {result.correctionsList.map((corr, idx) => (
                  <div key={idx} className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-1 text-[11px]">
                    <div className="text-red-400 line-through">Original: "{corr.original}"</div>
                    <div className="text-emerald-400 font-semibold">Corrected: "{corr.corrected}"</div>
                    <p className="text-slate-400 italic">💡 {corr.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-xs text-slate-500 text-center p-12">
              Enter your German draft on the left and click "Correct & Rewrite" to generate professional German output.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
