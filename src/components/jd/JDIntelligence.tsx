import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain,
  Upload,
  ClipboardPaste,
  Sparkles,
  RefreshCw,
  Target,
  Route,
  MessageSquareText,
  FileText,
  Crosshair,
  Layers,
  History,
  AlertCircle,
  CheckCircle2,
  CircleDashed,
  Copy,
  Plus,
  Trash2,
} from 'lucide-react';
import type { JDAnalysis, JDHistoryItem } from '../../types/jdIntelligence';
import {
  analyzeJobDescriptions,
  fetchJdHistory,
  loadLastAnalysis,
} from '../../services/jdIntelligenceService';

type ResultTab =
  | 'overview'
  | 'gaps'
  | 'roadmap'
  | 'interview'
  | 'resume'
  | 'letter'
  | 'multi'
  | 'history';

const SAMPLE_JD = `Senior Frontend Engineer (React / TypeScript)
Company: Berlin Fintech GmbH
Location: Berlin / Hybrid
Seniority: Senior
Experience: 5+ years

Required Skills:
- React, TypeScript, Redux, REST API
- Node.js basics, Testing (Jest/Cypress)
- Docker, CI/CD with GitHub Actions
- Strong English; German B1+ preferred

Preferred:
- AWS, System Design, PostgreSQL
- Mentoring and stakeholder communication

You will build customer-facing product surfaces, own performance, and collaborate with backend teams in an agile environment.`;

function CircularScore({ value, label, size = 120 }: { value: number; label: string; size?: number }) {
  const stroke = 8;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.min(100, Math.max(0, value)) / 100) * c;
  const color = value >= 75 ? '#34d399' : value >= 50 ? '#f59e0b' : '#f87171';

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="rotate-[-90deg]">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(148,163,184,0.15)" strokeWidth={stroke} />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={c}
            initial={{ strokeDashoffset: c }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-2xl font-black tabular-nums text-white">{value}%</span>
        </div>
      </div>
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
    </div>
  );
}

function SkillChip({ label, tone = 'neutral' }: { label: string; tone?: 'strong' | 'warn' | 'missing' | 'neutral' }) {
  const styles = {
    strong: 'border-emerald-500/40 bg-emerald-950/40 text-emerald-300',
    warn: 'border-amber-500/40 bg-amber-950/40 text-amber-300',
    missing: 'border-rose-500/40 bg-rose-950/40 text-rose-300',
    neutral: 'border-slate-700 bg-slate-950 text-slate-300',
  };
  return (
    <span className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${styles[tone]}`}>
      {label}
    </span>
  );
}

function ProgressBar({ value, label }: { value: number; label: string }) {
  const color = value >= 75 ? 'bg-emerald-500' : value >= 50 ? 'bg-amber-500' : 'bg-rose-500';
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-200">{label}</span>
        <span className="tabular-nums font-bold text-slate-400">{value}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-900">
        <motion.div
          className={`h-full rounded-full ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(100, Math.max(0, value))}%` }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}

function HeatCell({ skill, frequency }: { skill: string; frequency: number }) {
  const intensity = Math.min(1, frequency / 100);
  return (
    <div
      className="rounded-xl border border-slate-800 p-3 transition-transform hover:scale-[1.02]"
      style={{
        background: `linear-gradient(135deg, rgba(16,185,129,${0.08 + intensity * 0.35}), rgba(15,23,42,0.85))`,
      }}
    >
      <div className="text-xs font-bold text-white">{skill}</div>
      <div className="mt-1 text-lg font-black tabular-nums text-emerald-400">{frequency}%</div>
    </div>
  );
}

export const JDIntelligence: React.FC = () => {
  const [jdSlots, setJdSlots] = useState<string[]>([SAMPLE_JD]);
  const [resumeText, setResumeText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<JDAnalysis | null>(null);
  const [history, setHistory] = useState<JDHistoryItem[]>([]);
  const [resultTab, setResultTab] = useState<ResultTab>('overview');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const last = loadLastAnalysis();
    if (last) setAnalysis(last);
    void fetchJdHistory().then(setHistory);
  }, []);

  const multi = analysis?.multiJd;
  const hasGermanQs = (analysis?.interviewQuestions?.German?.length || 0) > 0;

  const resultTabs = useMemo(() => {
    const tabs: { id: ResultTab; label: string; icon: React.ReactNode }[] = [
      { id: 'overview', label: 'Match', icon: <Target className="h-3.5 w-3.5" /> },
      { id: 'gaps', label: 'Skill Gaps', icon: <Crosshair className="h-3.5 w-3.5" /> },
      { id: 'roadmap', label: 'Roadmap', icon: <Route className="h-3.5 w-3.5" /> },
      { id: 'interview', label: 'Interview', icon: <MessageSquareText className="h-3.5 w-3.5" /> },
      { id: 'resume', label: 'Resume', icon: <FileText className="h-3.5 w-3.5" /> },
      { id: 'letter', label: 'Cover Letter', icon: <ClipboardPaste className="h-3.5 w-3.5" /> },
      { id: 'multi', label: 'Multi-JD', icon: <Layers className="h-3.5 w-3.5" /> },
      { id: 'history', label: 'History', icon: <History className="h-3.5 w-3.5" /> },
    ];
    return tabs;
  }, []);

  const updateSlot = (index: number, value: string) => {
    setJdSlots((prev) => prev.map((s, i) => (i === index ? value : s)));
  };

  const addSlot = () => {
    if (jdSlots.length >= 12) return;
    setJdSlots((prev) => [...prev, '']);
  };

  const removeSlot = (index: number) => {
    setJdSlots((prev) => (prev.length === 1 ? prev : prev.filter((_, i) => i !== index)));
  };

  const onUploadFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    const texts: string[] = [];
    for (const file of Array.from(files)) {
      if (file.size > 400_000) {
        setError(`File ${file.name} is too large. Paste text instead.`);
        continue;
      }
      texts.push(await file.text());
    }
    if (!texts.length) return;
    setJdSlots((prev) => {
      const next = [...prev.filter((s) => s.trim()), ...texts];
      return next.length ? next.slice(0, 12) : [''];
    });
  };

  const runAnalysis = async () => {
    const texts = jdSlots.map((s) => s.trim()).filter(Boolean);
    if (!texts.length) {
      setError('Paste or upload at least one Germany job description.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await analyzeJobDescriptions({
        jdTexts: texts,
        resumeText,
        resumeLabel: 'Lebenslauf',
      });
      setAnalysis(result);
      setResultTab('overview');
      setHistory(await fetchJdHistory());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel flex items-start justify-between gap-4 rounded-2xl border border-slate-800 p-5"
      >
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-emerald-400">
            <Brain className="h-4 w-4" />
            <span>JD INTELLIGENCE</span>
          </div>
          <h2 className="mt-0.5 text-xl font-bold tracking-tight text-white">Germany Job Description Coach</h2>
          <p className="text-xs text-slate-400">
            Upload or paste German tech JDs. Get match score, skill gaps, roadmap, interview questions, and a honest cover letter — grounded only in your documents.
          </p>
        </div>
        {analysis && (
          <div className="hidden shrink-0 text-right sm:block">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Source</div>
            <div className="text-xs font-bold capitalize text-emerald-400">{analysis.source}</div>
          </div>
        )}
      </motion.div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        {/* Input column */}
        <div className="space-y-4 xl:col-span-2">
          <div className="glass-panel space-y-4 rounded-2xl border border-slate-800 p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Job Descriptions</h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 text-[11px] font-bold text-slate-300 hover:text-white"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Upload
                </button>
                <button
                  type="button"
                  onClick={addSlot}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-950/30 px-3 text-[11px] font-bold text-emerald-300"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add JD
                </button>
              </div>
              <input
                ref={fileRef}
                type="file"
                accept=".txt,.md,.json,text/plain"
                multiple
                className="hidden"
                onChange={(e) => void onUploadFiles(e.target.files)}
              />
            </div>

            <div className="space-y-3">
              {jdSlots.map((slot, index) => (
                <div key={index} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      JD {index + 1}
                    </label>
                    {jdSlots.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeSlot(index)}
                        className="text-slate-500 hover:text-rose-400"
                        aria-label={`Remove JD ${index + 1}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <textarea
                    rows={index === 0 ? 10 : 6}
                    value={slot}
                    onChange={(e) => updateSlot(index, e.target.value)}
                    placeholder="Paste a Germany job description..."
                    className="w-full touch-pan-y rounded-xl border border-slate-800 bg-slate-950 p-3 font-mono text-xs leading-relaxed text-slate-100 focus:border-emerald-500/50 focus:outline-none"
                  />
                </div>
              ))}
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Resume / Lebenslauf (optional)
              </label>
              <textarea
                rows={5}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your resume to unlock ATS match, keyword gaps, and a non-hallucinated cover letter..."
                className="w-full touch-pan-y rounded-xl border border-slate-800 bg-slate-950 p-3 font-mono text-xs leading-relaxed text-slate-100 focus:border-emerald-500/50 focus:outline-none"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-950/30 p-3 text-xs text-rose-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => void runAnalysis()}
              disabled={loading}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 text-sm font-bold text-slate-950 transition-all hover:bg-emerald-600 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Analyzing JDs for Germany fit...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Run JD Intelligence
                </>
              )}
            </button>
          </div>

          {analysis?.dailyMission && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-panel rounded-2xl border border-emerald-500/20 p-5"
            >
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Today&apos;s Mission</div>
              <h4 className="mt-1 text-base font-bold text-white">{analysis.dailyMission.title}</h4>
              <p className="mt-1 text-xs text-slate-400">{analysis.dailyMission.reason}</p>
            </motion.div>
          )}
        </div>

        {/* Results column */}
        <div className="xl:col-span-3">
          {!analysis && !loading && (
            <div className="glass-panel flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700 p-8 text-center">
              <CircleDashed className="mb-3 h-10 w-10 text-slate-600" />
              <h3 className="text-sm font-bold text-white">No analysis yet</h3>
              <p className="mt-1 max-w-sm text-xs text-slate-400">
                Paste one or more Germany job descriptions. Your AI career coach will score the match, expose gaps, and build a week-by-week plan.
              </p>
            </div>
          )}

          {loading && (
            <div className="glass-panel flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-slate-800 p-8">
              <RefreshCw className="mb-3 h-8 w-8 animate-spin text-emerald-400" />
              <p className="text-sm font-bold text-white">Reading the JD like a hiring manager...</p>
              <p className="mt-1 text-xs text-slate-400">Extracting skills · scoring gaps · drafting roadmap</p>
              <div className="mt-6 w-full max-w-md space-y-2">
                {['Extraction', 'Match score', 'Interview set'].map((step, i) => (
                  <motion.div
                    key={step}
                    initial={{ opacity: 0.3 }}
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.25 }}
                    className="h-2 rounded-full bg-slate-800"
                  >
                    <div className="h-full w-2/3 rounded-full bg-emerald-500/50" />
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {analysis && !loading && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 overflow-x-auto touch-pan-x border-b border-slate-800 pb-2">
                {resultTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setResultTab(tab.id)}
                    className={`flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl px-3 text-[11px] font-bold transition-all ${
                      resultTab === tab.id
                        ? 'bg-emerald-600 text-white'
                        : 'glass-card text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                ))}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={resultTab}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  {resultTab === 'overview' && (
                    <>
                      <div className="glass-panel grid grid-cols-1 gap-6 rounded-2xl border border-slate-800 p-5 md:grid-cols-3">
                        <div className="relative flex justify-center md:col-span-1">
                          <CircularScore value={analysis.matchScore.overall} label="Overall Match" />
                        </div>
                        <div className="relative flex justify-center md:col-span-1">
                          <CircularScore
                            value={analysis.resumeAnalysis.resumeMatchScore}
                            label="Resume Match"
                            size={110}
                          />
                        </div>
                        <div className="relative flex justify-center md:col-span-1">
                          <CircularScore
                            value={analysis.germanyReadiness.score}
                            label="Germany Readiness"
                            size={110}
                          />
                        </div>
                      </div>

                      <div className="glass-panel space-y-3 rounded-2xl border border-slate-800 p-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h3 className="text-sm font-bold text-white">{analysis.extraction.jobTitle}</h3>
                            <p className="text-xs text-slate-400">
                              {analysis.extraction.company} · {analysis.extraction.location} · {analysis.extraction.seniority}
                            </p>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            <SkillChip label={`German: ${analysis.extraction.germanRequirement}`} />
                            <SkillChip label={`English: ${analysis.extraction.englishRequirement}`} />
                            <SkillChip label={analysis.extraction.requiredExperience} />
                          </div>
                        </div>

                        <div className="space-y-3 pt-2">
                          {analysis.matchScore.breakdown.map((b) => (
                            <ProgressBar key={b.skill} label={b.skill} value={b.score} />
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                        {(
                          [
                            ['Technologies', analysis.extraction.technologies],
                            ['Cloud', analysis.extraction.cloud],
                            ['DevOps', analysis.extraction.devops],
                            ['Database', analysis.extraction.database],
                          ] as const
                        ).map(([label, items]) => (
                          <div key={label} className="glass-panel rounded-2xl border border-slate-800 p-4">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{label}</div>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {items.length ? items.map((s) => <SkillChip key={s} label={s} />) : <span className="text-[11px] text-slate-500">—</span>}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="glass-panel rounded-2xl border border-slate-800 p-5">
                        <h4 className="mb-3 text-sm font-bold text-white">Germany Readiness Factors</h4>
                        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                          {Object.entries(analysis.germanyReadiness.factors).map(([key, val]) => (
                            <div key={key} className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                {key.replace(/([A-Z])/g, ' $1')}
                              </div>
                              <div className="mt-1 text-lg font-black tabular-nums text-emerald-400">{Math.round(val)}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  {resultTab === 'gaps' && (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                      <div className="glass-panel space-y-3 rounded-2xl border border-slate-800 p-5">
                        <div className="flex items-center gap-2 text-emerald-400">
                          <CheckCircle2 className="h-4 w-4" />
                          <h3 className="text-sm font-bold">Already Strong</h3>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {analysis.skillGap.alreadyStrong.map((s) => (
                            <SkillChip key={s} label={s} tone="strong" />
                          ))}
                          {!analysis.skillGap.alreadyStrong.length && (
                            <p className="text-xs text-slate-500">No clear strengths detected yet — paste a resume.</p>
                          )}
                        </div>
                      </div>
                      <div className="glass-panel space-y-3 rounded-2xl border border-slate-800 p-5">
                        <div className="flex items-center gap-2 text-amber-400">
                          <AlertCircle className="h-4 w-4" />
                          <h3 className="text-sm font-bold">Needs Improvement</h3>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {analysis.skillGap.needsImprovement.map((s) => (
                            <SkillChip key={s} label={s} tone="warn" />
                          ))}
                        </div>
                      </div>
                      <div className="glass-panel space-y-3 rounded-2xl border border-slate-800 p-5">
                        <div className="flex items-center gap-2 text-rose-400">
                          <Target className="h-4 w-4" />
                          <h3 className="text-sm font-bold">Missing</h3>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {analysis.skillGap.missing.map((s) => (
                            <SkillChip key={s} label={s} tone="missing" />
                          ))}
                        </div>
                      </div>
                      <div className="glass-panel space-y-3 rounded-2xl border border-slate-800 p-5 md:col-span-3">
                        <h3 className="text-sm font-bold text-white">Priority Order</h3>
                        <ol className="space-y-2">
                          {analysis.skillGap.priorityOrder.map((skill, idx) => (
                            <li
                              key={skill}
                              className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2.5 text-xs"
                            >
                              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-950 text-[11px] font-black text-emerald-400">
                                {idx + 1}
                              </span>
                              <span className="font-bold text-slate-100">{skill}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  )}

                  {resultTab === 'roadmap' && (
                    <div className="space-y-3">
                      {analysis.learningRoadmap.map((week) => (
                        <motion.div
                          key={`${week.week}-${week.focus}`}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: week.week * 0.05 }}
                          className="glass-panel rounded-2xl border border-slate-800 p-5"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                                Week {week.week}
                              </div>
                              <h4 className="text-sm font-bold text-white">{week.focus}</h4>
                            </div>
                            <SkillChip label={week.focus} tone="warn" />
                          </div>
                          <p className="mt-2 text-xs text-slate-400">
                            <span className="font-bold text-slate-300">Why: </span>
                            {week.why}
                          </p>
                          <ul className="mt-3 space-y-1.5">
                            {(week.tasks || []).map((task) => (
                              <li key={task} className="flex items-start gap-2 text-xs text-slate-300">
                                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                                {task}
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      ))}
                    </div>
                  )}

                  {resultTab === 'interview' && (
                    <div className="space-y-4">
                      {(
                        [
                          ['React', analysis.interviewQuestions.React],
                          ['Backend', analysis.interviewQuestions.Backend],
                          ['Database', analysis.interviewQuestions.Database],
                          ['System Design', analysis.interviewQuestions['System Design']],
                          ['Behavioral', analysis.interviewQuestions.Behavioral],
                          ...(hasGermanQs ? [['German', analysis.interviewQuestions.German] as const] : []),
                        ] as const
                      ).map(([group, questions]) =>
                        questions?.length ? (
                          <div key={group} className="glass-panel space-y-3 rounded-2xl border border-slate-800 p-5">
                            <h3 className="text-sm font-bold text-white">{group}</h3>
                            <div className="space-y-2">
                              {questions.map((q, i) => (
                                <div key={`${group}-${i}`} className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs text-slate-200">
                                  {i + 1}. {q}
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : null
                      )}
                    </div>
                  )}

                  {resultTab === 'resume' && (
                    <div className="space-y-4">
                      <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 p-5">
                        <div>
                          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Resume Match Score</div>
                          <div className="text-4xl font-black tabular-nums text-emerald-400">
                            {analysis.resumeAnalysis.resumeMatchScore}%
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {analysis.resumeAnalysis.missingKeywords.map((k) => (
                            <SkillChip key={k} label={k} tone="missing" />
                          ))}
                        </div>
                      </div>
                      {(
                        [
                          ['Missing keywords', analysis.resumeAnalysis.missingKeywords],
                          ['Weak experience', analysis.resumeAnalysis.weakExperience],
                          ['Weak projects', analysis.resumeAnalysis.weakProjects],
                          ['ATS suggestions', analysis.resumeAnalysis.atsSuggestions],
                        ] as const
                      ).map(([title, items]) => (
                        <div key={title} className="glass-panel space-y-2 rounded-2xl border border-slate-800 p-5">
                          <h3 className="text-sm font-bold text-white">{title}</h3>
                          <ul className="space-y-1.5">
                            {items.map((item) => (
                              <li key={item} className="text-xs text-slate-300">
                                • {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}

                  {resultTab === 'letter' && (
                    <div className="glass-panel space-y-3 rounded-2xl border border-slate-800 p-5">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-white">Germany-style Cover Letter</h3>
                        <button
                          type="button"
                          onClick={() => void navigator.clipboard.writeText(analysis.coverLetter)}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-700 px-2.5 text-[11px] font-bold text-slate-300 hover:text-white"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          Copy
                        </button>
                      </div>
                      <pre className="whitespace-pre-wrap rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-200">
                        {analysis.coverLetter}
                      </pre>
                      <p className="text-[11px] text-slate-500">
                        No invented experience — gaps are stated honestly when the resume does not support a claim.
                      </p>
                    </div>
                  )}

                  {resultTab === 'multi' && (
                    <div className="space-y-4">
                      {!multi && (
                        <div className="glass-panel rounded-2xl border border-dashed border-slate-700 p-6 text-center text-xs text-slate-400">
                          Add multiple JDs and re-run analysis to unlock technology frequency and top-10 skill maps.
                        </div>
                      )}
                      {multi && (
                        <>
                          <div className="glass-panel rounded-2xl border border-slate-800 p-5">
                            <h3 className="mb-3 text-sm font-bold text-white">
                              Technology Frequency · {multi.jdCount} JDs
                            </h3>
                            <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
                              {multi.technologyFrequency.map((t) => (
                                <HeatCell key={t.skill} skill={t.skill} frequency={t.frequency} />
                              ))}
                            </div>
                          </div>
                          {(
                            [
                              ['Top 10 Most Requested Skills', multi.topRequiredSkills],
                              ['Top 10 Nice-to-Have Skills', multi.topNiceToHaveSkills],
                              ['Top 10 Soft Skills', multi.topSoftSkills],
                            ] as const
                          ).map(([title, items]) => (
                            <div key={title} className="glass-panel space-y-3 rounded-2xl border border-slate-800 p-5">
                              <h3 className="text-sm font-bold text-white">{title}</h3>
                              <div className="space-y-2">
                                {items.map((item) => (
                                  <ProgressBar key={`${title}-${item.skill}`} label={item.skill} value={item.frequency} />
                                ))}
                              </div>
                            </div>
                          ))}
                        </>
                      )}
                    </div>
                  )}

                  {resultTab === 'history' && (
                    <div className="space-y-3">
                      {!history.length && (
                        <div className="glass-panel rounded-2xl border border-dashed border-slate-700 p-6 text-center text-xs text-slate-400">
                          Analysis history will appear here after your first run.
                        </div>
                      )}
                      {history.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            if (item.analysis) {
                              setAnalysis(item.analysis);
                              setResultTab('overview');
                            }
                          }}
                          className="glass-panel flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-800 p-4 text-left transition hover:border-emerald-500/30"
                        >
                          <div>
                            <div className="text-sm font-bold text-white">{item.jobTitle || 'JD Analysis'}</div>
                            <div className="text-[11px] text-slate-400">
                              {item.company || 'Company n/a'} · {new Date(item.createdAt).toLocaleString()} · {item.source}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-black tabular-nums text-emerald-400">{item.matchScore}%</div>
                            <div className="text-[10px] text-slate-500">match</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
