import React, { useEffect, useState } from 'react';
import { Briefcase, Brain, Calculator, CheckSquare, DollarSign, FileCheck, MessageSquare } from 'lucide-react';
import { fetchCareerFromApi, type CareerContent } from '../services/apiService';
import { JDIntelligence } from './jd/JDIntelligence';

export const CareerHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'jd' | 'chancenkarte' | 'salary' | 'interview' | 'checklist'>('jd');
  const [content, setContent] = useState<CareerContent | null>(null);

  const [degreeRecognized, setDegreeRecognized] = useState(true);
  const [germanLevel, setGermanLevel] = useState<'A2' | 'B1' | 'B2'>('B1');
  const [experienceYears, setExperienceYears] = useState(3);
  const [ageUnder35, setAgeUnder35] = useState(true);

  useEffect(() => {
    void fetchCareerFromApi().then(setContent);
  }, []);

  let points = 0;
  if (degreeRecognized) points += 4;
  if (germanLevel === 'B1') points += 2;
  if (germanLevel === 'B2') points += 3;
  if (germanLevel === 'A2') points += 1;
  if (experienceYears >= 2) points += 2;
  if (experienceYears >= 5) points += 3;
  if (ageUnder35) points += 2;

  const passesChancenkarte = points >= 6;

  const salaries = content?.salaries || [
    { role: 'Junior Software Engineer', junior: '€52–65k', mid: '—', senior: '—' },
    { role: 'Mid-Level Engineer', junior: '—', mid: '€68–85k', senior: '—' },
    { role: 'Senior / Lead Engineer', junior: '—', mid: '—', senior: '€90–120k+' },
  ];

  const interviewQuestions = content?.interviewQuestions || [
    { de: 'Warum möchten Sie ausgerechnet in unserem Unternehmen in Deutschland arbeiten?', en: 'Why specifically do you want to work at our company in Germany?' },
    { de: 'Erklären Sie ein komplexes System, das Sie kürzlich entwickelt haben.', en: 'Explain a complex system design you recently built.' },
  ];

  const checklist = content?.checklist?.length
    ? content.checklist.map((c) => c.label)
    : [
        'Valid Passport (at least 12 months validity)',
        'University Degree Certificate + Transcript (English/German translation)',
        'Anabin H+ University Proof or ZAB Statement of Comparability',
        'Goethe-Institut / Telc German Language Certificate (B1 minimum recommended)',
        'German Format CV (Lebenslauf) with professional photo & signatures',
        'Proof of Blocked Account / Health Insurance (Sperrkonto / Incoming-Versicherung)',
      ];

  return (
    <div className="space-y-6">
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-indigo-400">
            <Briefcase className="w-4 h-4" />
            <span>MODULE 7: GERMANY CAREER HUB</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight mt-0.5">German Tech Job Market & Visa Engine</h2>
          <p className="text-xs text-slate-400">
            JD Intelligence, salaries, interview prep, and visa checklist — built only for Germany.
          </p>
        </div>
      </div>

      <div className="flex items-center space-x-2 border-b border-slate-800 pb-2 overflow-x-auto touch-pan-x">
        {(
          [
            { id: 'jd' as const, label: 'JD Intelligence', icon: <Brain className="w-4 h-4" /> },
            { id: 'chancenkarte' as const, label: 'Opportunity Card (Chancenkarte)', icon: <Calculator className="w-4 h-4" /> },
            { id: 'salary' as const, label: 'German Tech Salary Estimator', icon: <DollarSign className="w-4 h-4" /> },
            { id: 'interview' as const, label: 'German Tech Interview Prep', icon: <MessageSquare className="w-4 h-4" /> },
            { id: 'checklist' as const, label: 'Visa & Document Checklist', icon: <CheckSquare className="w-4 h-4" /> },
          ]
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 shrink-0 min-h-[44px] ${
              activeTab === tab.id
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'glass-card text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {activeTab === 'jd' && <JDIntelligence />}

      {activeTab === 'chancenkarte' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 glass-panel p-5 md:p-6 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Calculator className="w-4 h-4 text-indigo-400" />
              <span>Chancenkarte Points Calculator (Minimum 6 Points Required)</span>
            </h3>

            <div className="space-y-3.5 text-xs">
              <div className="flex items-center justify-between p-3.5 bg-slate-950 rounded-xl border border-slate-800 min-h-[54px]">
                <div className="pr-2">
                  <div className="font-bold text-slate-200">Recognized University Degree (Anabin / ZAB)</div>
                  <div className="text-slate-400 text-[11px]">H+ university rating or equivalent qualification</div>
                </div>
                <input
                  type="checkbox"
                  checked={degreeRecognized}
                  onChange={(e) => setDegreeRecognized(e.target.checked)}
                  className="w-6 h-6 accent-indigo-500 rounded cursor-pointer shrink-0"
                />
              </div>

              <div className="flex items-center justify-between p-3.5 bg-slate-950 rounded-xl border border-slate-800 min-h-[54px]">
                <div className="pr-2">
                  <div className="font-bold text-slate-200">German Language Proficiency</div>
                  <div className="text-slate-400 text-[11px]">Certified Goethe/Telc level</div>
                </div>
                <select
                  value={germanLevel}
                  onChange={(e) => setGermanLevel(e.target.value as 'A2' | 'B1' | 'B2')}
                  className="bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-xl px-3 py-2 font-semibold min-h-[40px]"
                >
                  <option value="A2">A2 Level (1 Point)</option>
                  <option value="B1">B1 Level (2 Points)</option>
                  <option value="B2">B2 Level (3 Points)</option>
                </select>
              </div>

              <div className="flex items-center justify-between p-3.5 bg-slate-950 rounded-xl border border-slate-800 min-h-[54px]">
                <div className="pr-2">
                  <div className="font-bold text-slate-200">Relevant Work Experience</div>
                  <div className="text-slate-400 text-[11px]">Years in software development</div>
                </div>
                <input
                  type="number"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(Number(e.target.value))}
                  className="w-20 bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-xl px-2.5 py-2 text-center font-bold min-h-[40px]"
                />
              </div>

              <div className="flex items-center justify-between p-3.5 bg-slate-950 rounded-xl border border-slate-800 min-h-[54px]">
                <div className="pr-2">
                  <div className="font-bold text-slate-200">Age Under 35</div>
                  <div className="text-slate-400 text-[11px]">Grants 2 bonus points</div>
                </div>
                <input
                  type="checkbox"
                  checked={ageUnder35}
                  onChange={(e) => setAgeUnder35(e.target.checked)}
                  className="w-6 h-6 accent-indigo-500 rounded cursor-pointer shrink-0"
                />
              </div>
            </div>
          </div>

          <div className="glass-panel p-5 md:p-6 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Score</div>
              <div className="text-4xl md:text-5xl font-black text-indigo-400 my-2">{points} / 6+ Points</div>
              <div
                className={`p-3.5 rounded-xl border text-xs font-bold ${
                  passesChancenkarte
                    ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-400'
                    : 'bg-amber-950/50 border-amber-500/40 text-amber-400'
                }`}
              >
                {passesChancenkarte
                  ? 'ELIGIBLE FOR OPPORTUNITY CARD'
                  : 'NEED MORE POINTS (Target B1 German)'}
              </div>
            </div>

            <p className="text-[11px] md:text-xs text-slate-400 leading-relaxed">
              The Opportunity Card (Chancenkarte) permits a 1-year residence stay in Germany to look for a
              full-time software engineering job.
            </p>
          </div>
        </div>
      )}

      {activeTab === 'salary' && (
        <div className="glass-panel p-5 md:p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2">
            <DollarSign className="w-4 h-4 text-emerald-400" />
            <span>Germany Software Engineer Salary Ranges (2026 Standards)</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {salaries.slice(0, 3).map((row) => (
              <div key={row.role} className="glass-card p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="text-slate-400 font-bold">{row.role}</div>
                <div className="text-xl md:text-2xl font-black text-emerald-400">
                  {row.junior !== '—' ? row.junior : row.mid !== '—' ? row.mid : row.senior} / yr
                </div>
                <p className="text-[11px] text-slate-500">Loaded from career API content store.</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'interview' && (
        <div className="glass-panel p-5 md:p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white">Common German Tech Interview Questions</h3>
          <div className="space-y-3 text-xs">
            {interviewQuestions.map((q, idx) => (
              <div key={idx} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                <div className="font-bold text-emerald-400">
                  {idx + 1}. "{q.de}"
                </div>
                <p className="text-slate-300">{q.en}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'checklist' && (
        <div className="glass-panel p-5 md:p-6 rounded-2xl border border-slate-800 space-y-4 text-xs">
          <h3 className="text-sm font-bold text-white">German Job Seeker & Work Visa Document Checklist</h3>
          <div className="space-y-2.5">
            {checklist.map((doc, idx) => (
              <div
                key={idx}
                className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 flex items-center space-x-3 min-h-[48px]"
              >
                <FileCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-slate-200 font-medium">{doc}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
