import React, { useEffect, useState } from 'react';
import type { SpeakingFeedbackResponse } from '../services/aiService';
import { evaluateSpeakingSubmission } from '../services/aiService';
import { fetchSpeakingPrompts } from '../services/apiService';
import { fetchTtsStatus, speakGerman } from '../services/voiceService';
import { Mic, MicOff, Volume2, Sparkles, Award, RefreshCw } from 'lucide-react';

interface SpeakingPracticeProps {
  onMinutesLogged?: (minutes: number) => void;
}

export const SpeakingPractice: React.FC<SpeakingPracticeProps> = ({ onMinutesLogged }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [feedback, setFeedback] = useState<SpeakingFeedbackResponse | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [ttsProvider, setTtsProvider] = useState<'elevenlabs' | 'browser'>('browser');
  const [samplePrompts, setSamplePrompts] = useState<string[]>([
    'Stellen Sie sich bitte kurz vor. (Please introduce yourself briefly.)',
  ]);
  const [selectedPrompt, setSelectedPrompt] = useState(samplePrompts[0]);

  useEffect(() => {
    void fetchSpeakingPrompts().then((prompts) => {
      if (prompts.length) {
        setSamplePrompts(prompts);
        setSelectedPrompt(prompts[0]);
      }
    });
    void fetchTtsStatus().then((s) => setTtsProvider(s.configured ? 'elevenlabs' : 'browser'));
  }, []);

  const toggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      if (transcript.length > 5) {
        void handleEvaluate(transcript);
        onMinutesLogged?.(1);
      }
    } else {
      setIsRecording(true);
      setTranscript('');
      setFeedback(null);
      startSTT();
    }
  };

  const startSTT = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = 'de-DE';
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event: any) => {
        let currentText = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentText += event.results[i][0].transcript;
        }
        setTranscript(currentText);
      };

      recognition.start();
    } else {
      setTimeout(() => {
        setTranscript(
          'Ich heiße Alex. Ich habe fünf Jahre Erfahrung in Python und React. Ich möchte nach Berlin ziehen, weil Deutschland tolle Karrierechancen hat.'
        );
      }, 1500);
    }
  };

  const handleEvaluate = async (textToEval: string) => {
    setAnalyzing(true);
    const res = await evaluateSpeakingSubmission(textToEval, selectedPrompt);
    setFeedback(res);
    setAnalyzing(false);
  };

  const speakText = async (text: string, id: string) => {
    setSpeakingId(id);
    try {
      const provider = await speakGerman(text);
      if (provider === 'elevenlabs' || provider === 'browser') {
        setTtsProvider(provider);
      }
    } finally {
      setSpeakingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-blue-400">
            <Mic className="w-4 h-4" />
            <span>MODULE 3: SPEAKING PRACTICE</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight mt-0.5">Voice Trainer & AI Feedback</h2>
          <p className="text-xs text-slate-400">
            German audio via {ttsProvider === 'elevenlabs' ? 'ElevenLabs' : 'browser TTS'} · evaluation via Gemini when configured.
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-blue-950/40 border border-blue-500/30 px-3 py-1.5 rounded-xl text-blue-300 text-xs font-bold">
          <Award className="w-4 h-4 text-blue-400" />
          <span>Daily Goal: 10 Minutes</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="md:col-span-1 lg:col-span-2 glass-panel p-5 md:p-6 rounded-2xl border border-slate-800 space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Select Speaking Prompt
            </label>
            <div className="grid grid-cols-1 gap-2.5">
              {samplePrompts.map((prompt, idx) => (
                <div
                  key={idx}
                  onClick={() => setSelectedPrompt(prompt)}
                  className={`p-3.5 rounded-xl border text-xs cursor-pointer transition-all flex items-center justify-between min-h-[48px] ${
                    selectedPrompt === prompt
                      ? 'bg-blue-950/40 border-blue-500/50 text-blue-200 font-medium'
                      : 'glass-card border-slate-800/80 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span className="pr-2">{prompt}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      void speakText(prompt, `prompt-${idx}`);
                    }}
                    disabled={speakingId === `prompt-${idx}`}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 min-h-[40px] min-w-[40px] flex items-center justify-center shrink-0 disabled:opacity-50"
                    title="Listen to German Audio (ElevenLabs)"
                  >
                    {speakingId === `prompt-${idx}` ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center justify-center p-6 md:p-8 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-4">
            <button
              onClick={toggleRecording}
              className={`w-20 h-20 md:w-24 md:h-24 rounded-full flex items-center justify-center transition-all shadow-xl active:scale-95 ${
                isRecording
                  ? 'bg-red-500 hover:bg-red-600 animate-pulse text-white shadow-red-900/50 scale-105'
                  : 'bg-emerald-500 hover:bg-emerald-600 text-slate-950 shadow-emerald-900/50'
              }`}
            >
              {isRecording ? (
                <MicOff className="w-8 h-8 md:w-10 md:h-10" />
              ) : (
                <Mic className="w-8 h-8 md:w-10 md:h-10" />
              )}
            </button>
            <p className="text-xs font-bold text-slate-300 text-center">
              {isRecording
                ? 'Recording German Speech... Click to Stop'
                : 'Click Mic to Start 10-Minute Daily Practice'}
            </p>

            <div className="w-full bg-slate-900 p-4 rounded-xl border border-slate-800 text-xs min-h-[80px]">
              <span className="text-[10px] uppercase font-bold text-slate-500 block mb-1">
                Live Speech-to-Text:
              </span>
              <p className="text-slate-200 italic">
                {transcript ||
                  (isRecording
                    ? 'Listening for German speech...'
                    : 'Press Mic button and speak in German.')}
              </p>
            </div>
          </div>
        </div>

        <div className="glass-panel p-5 md:p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center space-x-2 text-xs font-bold text-emerald-400">
            <Sparkles className="w-4 h-4" />
            <span>AI Speaking Feedback</span>
          </div>

          {analyzing ? (
            <div className="flex flex-col items-center justify-center p-8 text-xs text-slate-400 space-y-2">
              <RefreshCw className="w-6 h-6 animate-spin text-emerald-400" />
              <span>Analyzing pronunciation & grammar...</span>
            </div>
          ) : feedback ? (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                  <div className="text-[10px] text-slate-400">Grammar</div>
                  <div className="text-lg font-black text-emerald-400">{feedback.grammarScore}%</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                  <div className="text-[10px] text-slate-400">Pronunciation</div>
                  <div className="text-lg font-black text-blue-400">{feedback.pronunciationScore}%</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                  <div className="text-[10px] text-slate-400">Vocabulary</div>
                  <div className="text-lg font-black text-purple-400">{feedback.vocabularyScore}%</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                  <div className="text-[10px] text-slate-400">Confidence</div>
                  <div className="text-lg font-black text-amber-400">{feedback.confidenceScore}%</div>
                </div>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <div className="font-bold text-slate-300 mb-1">Feedback Summary:</div>
                <p className="text-slate-400 leading-relaxed">{feedback.overallFeedback}</p>
              </div>

              <div className="space-y-2">
                <div className="font-bold text-slate-300">Suggested Career Phrases:</div>
                {feedback.suggestedPhrases.map((phrase, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-[11px] text-emerald-300 flex items-center justify-between min-h-[44px]"
                  >
                    <span className="pr-2">"{phrase}"</span>
                    <button
                      onClick={() => void speakText(phrase, `phrase-${idx}`)}
                      disabled={speakingId === `phrase-${idx}`}
                      className="p-1.5 text-slate-400 hover:text-white rounded bg-slate-800 min-h-[36px] min-w-[36px] flex items-center justify-center shrink-0 disabled:opacity-50"
                    >
                      {speakingId === `phrase-${idx}` ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-xs text-slate-500 text-center p-8">
              Complete a 1-minute speech recording to receive instant AI score breakdowns.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
