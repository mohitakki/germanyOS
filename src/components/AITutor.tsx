import React, { useState } from 'react';
import type { GermanLevel, ScenarioMode } from '../types';
import { chatWithAITutor, type AITutorResponse } from '../services/aiService';
import { Bot, Send, User, CheckCircle, Lightbulb, RefreshCw } from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  responseObj?: AITutorResponse;
}

export const AITutor: React.FC = () => {
  const [level, setLevel] = useState<GermanLevel>('A1');
  const [scenario, setScenario] = useState<ScenarioMode>('interview');
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      sender: 'ai',
      text: 'Hallo! Ich bin dein KI-Deutschlehrer (Level A1). Wie heißt du und was machst du?',
      responseObj: {
        germanReply: 'Hallo! Ich bin dein KI-Deutschlehrer (Level A1). Wie heißt du und was machst du?',
        englishTranslation: 'Hello! I am your AI German tutor (Level A1). What is your name and what do you do?',
        grammarCorrections: [],
        vocabularyTips: ['Try saying: "Hallo, ich heiße [Name]. Ich bin Software-Entwickler."'],
      },
    },
  ]);

  const levels: GermanLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
  const scenarios: { id: ScenarioMode; label: string }[] = [
    { id: 'interview', label: '💼 Job Interview' },
    { id: 'office', label: '🏢 Office & Standup' },
    { id: 'apartment', label: '🏠 Apartment Hunting' },
    { id: 'networking', label: '🤝 Tech Networking' },
    { id: 'daily', label: '☕ Daily Life' },
    { id: 'restaurant', label: '🍽️ Restaurant' },
    { id: 'airport', label: '✈️ Airport & Visa' },
    { id: 'hospital', label: '🏥 Healthcare' },
  ];

  const handleSend = async () => {
    if (!inputMessage.trim() || loading) return;

    const userMsgText = inputMessage;
    setInputMessage('');

    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: userMsgText,
    };

    setMessages((prev) => [...prev, newMsg]);
    setLoading(true);

    const historyForAI = messages.map(m => ({
      role: m.sender === 'user' ? ('user' as const) : ('assistant' as const),
      content: m.text,
    }));

    const aiRes = await chatWithAITutor(userMsgText, level, scenario, historyForAI);

    const aiMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      sender: 'ai',
      text: aiRes.germanReply,
      responseObj: aiRes,
    };

    setMessages((prev) => [...prev, aiMsg]);
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-emerald-400">
            <Bot className="w-4 h-4" />
            <span>MODULE 2: AI GERMAN TUTOR</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight mt-0.5">Interactive German Coach (A1 Beginner)</h2>
          <p className="text-xs text-slate-400">Simple, encouraging German practice tailored for moving to & working in Germany.</p>
        </div>

        {/* Controls: Level & Scenario (iPad Touch Optimized) */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Level Switcher */}
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl p-1 min-h-[44px]">
            {levels.map((lvl) => (
              <button
                key={lvl}
                onClick={() => setLevel(lvl)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all min-h-[36px] ${
                  level === lvl ? 'bg-emerald-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          {/* Scenario Selector */}
          <select
            value={scenario}
            onChange={(e) => setScenario(e.target.value as ScenarioMode)}
            className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl px-3.5 py-2.5 font-medium focus:outline-none focus:border-emerald-500/50 min-h-[44px]"
          >
            {scenarios.map((sc) => (
              <option key={sc.id} value={sc.id}>
                {sc.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Chat Interface */}
      <div className="glass-panel rounded-2xl border border-slate-800 flex flex-col h-[540px] md:h-[600px] overflow-hidden">
        {/* Messages Scroll View */}
        <div className="flex-1 p-4 md:p-5 overflow-y-auto space-y-4 touch-pan-y">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div className="flex items-center space-x-2 text-[10px] text-slate-400 mb-1 px-1">
                {msg.sender === 'user' ? (
                  <>
                    <span>You</span>
                    <User className="w-3 h-3 text-emerald-400" />
                  </>
                ) : (
                  <>
                    <Bot className="w-3 h-3 text-emerald-400" />
                    <span>AI Tutor (Gemini - Level {level})</span>
                  </>
                )}
              </div>

              <div
                className={`max-w-xl md:max-w-2xl p-4 rounded-2xl text-xs md:text-sm leading-relaxed space-y-2.5 ${
                  msg.sender === 'user'
                    ? 'bg-emerald-600 text-white rounded-tr-none'
                    : 'glass-card border border-slate-800 text-slate-100 rounded-tl-none'
                }`}
              >
                <p className="font-medium">{msg.text}</p>

                {/* AI Response Breakdown */}
                {msg.responseObj && (
                  <div className="border-t border-white/10 pt-2.5 space-y-2 text-[11px] md:text-xs">
                    {/* Translation */}
                    <div className="text-slate-300 italic">
                      💡 <strong>Translation:</strong> "{msg.responseObj.englishTranslation}"
                    </div>

                    {/* Grammar Corrections */}
                    {msg.responseObj.grammarCorrections.length > 0 && (
                      <div className="bg-amber-950/40 border border-amber-500/30 p-2.5 rounded-lg text-amber-300 text-[11px] space-y-1">
                        <div className="font-bold flex items-center space-x-1">
                          <CheckCircle className="w-3.5 h-3.5 text-amber-400" />
                          <span>Grammar Feedback:</span>
                        </div>
                        {msg.responseObj.grammarCorrections.map((corr, i) => (
                          <div key={i}>• {corr}</div>
                        ))}
                      </div>
                    )}

                    {/* Vocab Tips */}
                    {msg.responseObj.vocabularyTips.length > 0 && (
                      <div className="bg-blue-950/40 border border-blue-500/30 p-2.5 rounded-lg text-blue-300 text-[11px] space-y-1">
                        <div className="font-bold flex items-center space-x-1">
                          <Lightbulb className="w-3.5 h-3.5 text-blue-400" />
                          <span>Vocabulary Tip:</span>
                        </div>
                        {msg.responseObj.vocabularyTips.map((tip, i) => (
                          <div key={i}>• {tip}</div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center space-x-2 text-xs text-slate-400 p-2">
              <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
              <span>Gemini AI is generating A1 German response...</span>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-950/80 flex items-center space-x-3">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={`Type simple German (Level ${level}, e.g. "Hallo, ich bin Entwickler")...`}
            className="flex-1 bg-slate-900 border border-slate-800 text-slate-100 text-xs md:text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500/50 min-h-[48px]"
          />
          <button
            onClick={handleSend}
            disabled={loading}
            className="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs md:text-sm flex items-center space-x-2 transition-all disabled:opacity-50 min-h-[48px] shrink-0"
          >
            <span>Send</span>
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
