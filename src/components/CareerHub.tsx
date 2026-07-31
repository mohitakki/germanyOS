import React, { useState } from 'react';
import { Briefcase, Calculator, CheckSquare, DollarSign, FileCheck, MessageSquare } from 'lucide-react';

export const CareerHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'chancenkarte' | 'salary' | 'interview' | 'checklist'>('chancenkarte');

  // Opportunity Card Points Calculator State
  const [degreeRecognized, setDegreeRecognized] = useState(true);
  const [germanLevel, setGermanLevel] = useState<'A2' | 'B1' | 'B2'>('B1');
  const [experienceYears, setExperienceYears] = useState(3);
  const [ageUnder35, setAgeUnder35] = useState(true);

  // Points Calculation
  let points = 0;
  if (degreeRecognized) points += 4;
  if (germanLevel === 'B1') points += 2;
  if (germanLevel === 'B2') points += 3;
  if (experienceYears >= 2) points += 2;
  if (experienceYears >= 5) points += 3;
  if (ageUnder35) points += 2;

  const passesChancenkarte = points >= 6;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-indigo-400">
            <Briefcase className="w-4 h-4" />
            <span>MODULE 7: GERMANY CAREER HUB</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight mt-0.5">German Tech Job Market & Visa Engine</h2>
          <p className="text-xs text-slate-400">Opportunity Card points, salary expectations, tech interview questions, and visa checklist.</p>
        </div>
      </div>

      {/* Career Subtabs (Horizontally Scrollable on iPad) */}
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-2 overflow-x-auto touch-pan-x">
        <button
          onClick={() => setActiveTab('chancenkarte')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 shrink-0 min-h-[44px] ${
            activeTab === 'chancenkarte'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'glass-card text-slate-400 hover:text-slate-200'
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>Opportunity Card (Chancenkarte)</span>
        </button>

        <button
          onClick={() => setActiveTab('salary')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 shrink-0 min-h-[44px] ${
            activeTab === 'salary'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'glass-card text-slate-400 hover:text-slate-200'
          }`}
        >
          <DollarSign className="w-4 h-4" />
          <span>German Tech Salary Estimator</span>
        </button>

        <button
          onClick={() => setActiveTab('interview')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 shrink-0 min-h-[44px] ${
            activeTab === 'interview'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'glass-card text-slate-400 hover:text-slate-200'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>German Tech Interview Prep</span>
        </button>

        <button
          onClick={() => setActiveTab('checklist')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 shrink-0 min-h-[44px] ${
            activeTab === 'checklist'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'glass-card text-slate-400 hover:text-slate-200'
          }`}
        >
          <CheckSquare className="w-4 h-4" />
          <span>Visa & Document Checklist</span>
        </button>
      </div>

      {/* Tab 1: Opportunity Card Calculator */}
      {activeTab === 'chancenkarte' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 glass-panel p-5 md:p-6 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Calculator className="w-4 h-4 text-indigo-400" />
              <span>Chancenkarte Points Calculator (Minimum 6 Points Required)</span>
            </h3>

            <div className="space-y-3.5 text-xs">
              {/* Question 1 */}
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

              {/* Question 2 */}
              <div className="flex items-center justify-between p-3.5 bg-slate-950 rounded-xl border border-slate-800 min-h-[54px]">
                <div className="pr-2">
                  <div className="font-bold text-slate-200">German Language Proficiency</div>
                  <div className="text-slate-400 text-[11px]">Certified Goethe/Telc level</div>
                </div>
                <select
                  value={germanLevel}
                  onChange={(e) => setGermanLevel(e.target.value as any)}
                  className="bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-xl px-3 py-2 font-semibold min-h-[40px]"
                >
                  <option value="A2">A2 Level (1 Point)</option>
                  <option value="B1">B1 Level (2 Points)</option>
                  <option value="B2">B2 Level (3 Points)</option>
                </select>
              </div>

              {/* Question 3 */}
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

              {/* Question 4 */}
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

          {/* Results Score Box */}
          <div className="glass-panel p-5 md:p-6 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Score</div>
              <div className="text-4xl md:text-5xl font-black text-indigo-400 my-2">{points} / 6+ Points</div>
              <div className={`p-3.5 rounded-xl border text-xs font-bold ${
                passesChancenkarte ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-400' : 'bg-amber-950/50 border-amber-500/40 text-amber-400'
              }`}>
                {passesChancenkarte ? '✅ ELIGIBLE FOR OPPORTUNITY CARD' : '⚠️ NEED MORE POINTS (Target B1 German)'}
              </div>
            </div>

            <p className="text-[11px] md:text-xs text-slate-400 leading-relaxed">
              The Opportunity Card (Chancenkarte) permits a 1-year residence stay in Germany to look for a full-time software engineering job.
            </p>
          </div>
        </div>
      )}

      {/* Tab 2: German Salary Estimator */}
      {activeTab === 'salary' && (
        <div className="glass-panel p-5 md:p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2">
            <DollarSign className="w-4 h-4 text-emerald-400" />
            <span>Germany Software Engineer Salary Ranges (2026 Standards)</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="glass-card p-4 rounded-xl border border-slate-800 space-y-2">
              <div className="text-slate-400 font-bold">Junior Software Engineer (0-2 Yrs)</div>
              <div className="text-xl md:text-2xl font-black text-emerald-400">€52,000 - €65,000 / yr</div>
              <p className="text-[11px] text-slate-500">Exceeds EU Blue Card threshold for STEM (€45,300).</p>
            </div>

            <div className="glass-card p-4 rounded-xl border border-slate-800 space-y-2">
              <div className="text-slate-400 font-bold">Mid-Level Software Engineer (3-5 Yrs)</div>
              <div className="text-xl md:text-2xl font-black text-blue-400">€68,000 - €85,000 / yr</div>
              <p className="text-[11px] text-slate-500">Standard for Berlin, Munich, Hamburg tech hubs.</p>
            </div>

            <div className="glass-card p-4 rounded-xl border border-slate-800 space-y-2">
              <div className="text-slate-400 font-bold">Senior / Lead Engineer (6+ Yrs)</div>
              <div className="text-xl md:text-2xl font-black text-purple-400">€90,000 - €120,000+ / yr</div>
              <p className="text-[11px] text-slate-500">Includes stock options & bonus structures.</p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Tech Interview Questions */}
      {activeTab === 'interview' && (
        <div className="glass-panel p-5 md:p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white">Common German Tech Interview Questions</h3>
          <div className="space-y-3 text-xs">
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
              <div className="font-bold text-emerald-400">1. "Warum möchten Sie ausgerechnet in unserem Unternehmen in Deutschland arbeiten?"</div>
              <p className="text-slate-300">Why specifically do you want to work at our company in Germany?</p>
              <div className="text-[11px] text-slate-400 italic pt-1">Tip: Mention the engineering culture, product impact, and long-term commitment to living in Germany.</div>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
              <div className="font-bold text-blue-400">2. "Erklären Sie ein komplexes System, das Sie kürzlich entwickelt haben."</div>
              <p className="text-slate-300">Explain a complex system design you recently built.</p>
              <div className="text-[11px] text-slate-400 italic pt-1">Tip: Use structured STAR method with technical terms: Architektur, Datenbank, Fehlertoleranz.</div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Visa Checklist */}
      {activeTab === 'checklist' && (
        <div className="glass-panel p-5 md:p-6 rounded-2xl border border-slate-800 space-y-4 text-xs">
          <h3 className="text-sm font-bold text-white">German Job Seeker & Work Visa Document Checklist</h3>
          <div className="space-y-2.5">
            {[
              "Valid Passport (at least 12 months validity)",
              "University Degree Certificate + Transcript (English/German translation)",
              "Anabin H+ University Proof or ZAB Statement of Comparability",
              "Goethe-Institut / Telc German Language Certificate (B1 minimum recommended)",
              "German Format CV (Lebenslauf) with professional photo & signatures",
              "Proof of Blocked Account / Health Insurance (Sperrkonto / Incoming-Versicherung)",
            ].map((doc, idx) => (
              <div key={idx} className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 flex items-center space-x-3 min-h-[48px]">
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
