import React, { useState } from 'react';
import type { GrammarTopic } from '../types';
import { GraduationCap, CheckCircle2, XCircle, HelpCircle, Sparkles } from 'lucide-react';

interface GrammarCoachProps {
  topics: GrammarTopic[];
}

export const GrammarCoach: React.FC<GrammarCoachProps> = ({ topics }) => {
  const [selectedTopic, setSelectedTopic] = useState<GrammarTopic>(topics[0]);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({});

  const handleAnswerSubmit = (exerciseId: string, answer: string) => {
    setUserAnswers((prev) => ({ ...prev, [exerciseId]: answer }));
    setSubmitted((prev) => ({ ...prev, [exerciseId]: true }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-purple-400">
            <GraduationCap className="w-4 h-4" />
            <span>MODULE 5: GRAMMAR COACH</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight mt-0.5">Interactive German Grammar</h2>
          <p className="text-xs text-slate-400">Master German sentence structure, cases, and Konjunktiv II for job interviews.</p>
        </div>
      </div>

      {/* Topic Switcher Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {topics.map((topic) => (
          <div
            key={topic.id}
            onClick={() => {
              setSelectedTopic(topic);
              setUserAnswers({});
              setSubmitted({});
            }}
            className={`p-4 rounded-xl border cursor-pointer transition-all ${
              selectedTopic.id === topic.id
                ? 'bg-purple-950/40 border-purple-500/50 text-white shadow-lg'
                : 'glass-card border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-900 text-purple-300">
                {topic.level}
              </span>
              <span className="text-[11px] text-slate-500">{topic.exercises.length} Exercises</span>
            </div>
            <h3 className="text-xs font-bold text-slate-200 mt-2">{topic.title}</h3>
          </div>
        ))}
      </div>

      {/* Lesson Breakdown & Key Rule */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex items-center space-x-2 text-purple-400 text-xs font-bold">
          <Sparkles className="w-4 h-4" />
          <span>Core Rule Summary: {selectedTopic.title}</span>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">{selectedTopic.summary}</p>

        <div className="bg-purple-950/50 border border-purple-500/30 p-3.5 rounded-xl text-xs text-purple-200 font-mono">
          <span className="font-bold text-purple-400 block mb-1">⚡ Key Rule:</span>
          {selectedTopic.keyRule}
        </div>
      </div>

      {/* Interactive Exercises */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
        <h3 className="text-sm font-bold text-white flex items-center space-x-2">
          <HelpCircle className="w-4 h-4 text-purple-400" />
          <span>Interactive Exercises ({selectedTopic.exercises.length})</span>
        </h3>

        <div className="space-y-4">
          {selectedTopic.exercises.map((ex, idx) => {
            const currentAnswer = userAnswers[ex.id] || '';
            const isSubmitted = submitted[ex.id];
            const isCorrect = currentAnswer.trim().toLowerCase() === ex.correctAnswer.trim().toLowerCase();

            return (
              <div key={ex.id} className="glass-card p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-purple-400">Exercise #{idx + 1}</span>
                  <span className="text-[10px] uppercase font-bold text-slate-500">{ex.type.replace('_', ' ')}</span>
                </div>

                <p className="text-xs font-medium text-slate-100">{ex.question}</p>

                {/* Multiple Choice Options */}
                {ex.options && (
                  <div className="flex flex-wrap gap-2">
                    {ex.options.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => handleAnswerSubmit(ex.id, opt)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                          currentAnswer === opt
                            ? 'bg-purple-600 text-white border-purple-400'
                            : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}

                {/* Text Fill Input */}
                {!ex.options && (
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={currentAnswer}
                      onChange={(e) => setUserAnswers((prev) => ({ ...prev, [ex.id]: e.target.value }))}
                      placeholder="Type your German answer..."
                      className="flex-1 bg-slate-950 border border-slate-800 text-slate-100 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-purple-500"
                    />
                    <button
                      onClick={() => handleAnswerSubmit(ex.id, currentAnswer)}
                      className="px-3 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold"
                    >
                      Check
                    </button>
                  </div>
                )}

                {/* Submission Feedback & AI Explanation */}
                {isSubmitted && (
                  <div className={`p-3 rounded-xl border text-xs space-y-1 ${
                    isCorrect ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300' : 'bg-red-950/40 border-red-500/30 text-red-300'
                  }`}>
                    <div className="flex items-center space-x-2 font-bold">
                      {isCorrect ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <XCircle className="w-4 h-4 text-red-400" />}
                      <span>{isCorrect ? 'Richtig! (Correct)' : `Falsch. Correct Answer: "${ex.correctAnswer}"`}</span>
                    </div>
                    <p className="text-[11px] opacity-90">💡 <strong>AI Explanation:</strong> {ex.explanation}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
