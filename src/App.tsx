import React, { useState, useEffect, useRef } from 'react';
import type {
  NavSection,
  ToolId,
  UserStats,
  MissionTask,
  VocabWord,
  GrammarTopic,
  RAGResource,
} from './types';
import {
  fetchStatsFromApi,
  persistStatsToApi,
  fetchTasksFromApi,
  persistTasksToApi,
  fetchVocabFromApi,
  persistVocabToApi,
  fetchGrammarFromApi,
  fetchResourcesFromApi,
} from './services/apiService';
import { loadStats, loadTasks, loadVocab, loadGrammar, loadRAGResources } from './services/storageService';
import { ThemeProvider } from './context/ThemeContext';
import { LocaleProvider, useLocale } from './context/LocaleContext';
import { computeGermanyReadiness } from './lib/readiness';
import { loadJdReadinessExtras } from './lib/jdReadiness';

import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { LearnHub } from './components/LearnHub';
import { SpeakHub } from './components/SpeakHub';
import { CareerHub } from './components/CareerHub';
import { ProgressHub } from './components/ProgressHub';
import { FocusMode } from './components/FocusMode';

const AppShell: React.FC = () => {
  const { toggleLocale, germanMode, t } = useLocale();
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [learnTool, setLearnTool] = useState<ToolId>('vocab');
  const [stats, setStats] = useState<UserStats>(loadStats);
  const [tasks, setTasks] = useState<MissionTask[]>(loadTasks);
  const [vocabList, setVocabList] = useState<VocabWord[]>(loadVocab);
  const [grammarTopics, setGrammarTopics] = useState<GrammarTopic[]>(loadGrammar);
  const [ragResources, setRagResources] = useState<RAGResource[]>(loadRAGResources);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [focusOpen, setFocusOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const allowPersist = useRef(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [nextStats, nextTasks, nextVocab, nextGrammar, nextResources] = await Promise.all([
        fetchStatsFromApi(),
        fetchTasksFromApi(),
        fetchVocabFromApi(),
        fetchGrammarFromApi(),
        fetchResourcesFromApi(),
      ]);
      if (cancelled) return;
      setStats(nextStats);
      setTasks(nextTasks);
      setVocabList(nextVocab);
      setGrammarTopics(nextGrammar);
      setRagResources(nextResources);
      setHydrated(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const timer = window.setTimeout(() => {
      allowPersist.current = true;
    }, 150);
    return () => window.clearTimeout(timer);
  }, [hydrated]);

  useEffect(() => {
    if (!hydrated || !allowPersist.current) return;
    void persistStatsToApi(stats);
  }, [stats, hydrated]);

  useEffect(() => {
    if (!hydrated || !allowPersist.current) return;
    void persistTasksToApi(tasks);
  }, [tasks, hydrated]);

  useEffect(() => {
    if (!hydrated || !allowPersist.current) return;
    void persistVocabToApi(vocabList);
  }, [vocabList, hydrated]);

  const handleToggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === taskId ? { ...task, completed: !task.completed } : task))
    );
  };

  const handleToggleVocabMastered = (vocabId: string) => {
    setVocabList((prev) => {
      const next = prev.map((v) => (v.id === vocabId ? { ...v, mastered: !v.mastered } : v));
      const masteredCount = next.filter((v) => v.mastered).length;
      setStats((s) => ({ ...s, vocabLearned: masteredCount }));
      return next;
    });
  };

  const handleNavigate = (section: NavSection, tool?: ToolId) => {
    setActiveSection(section);
    if (section === 'learn' && tool) setLearnTool(tool);
    if (section === 'speak') setLearnTool('speaking');
  };

  const completedTasksCount = tasks.filter((task) => task.completed).length;
  const uncompletedTasksCount = tasks.length - completedTasksCount;
  const readiness = computeGermanyReadiness(stats, tasks, vocabList, loadJdReadinessExtras()).total;

  return (
    <div className="app-shell min-h-screen flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950">
      <Navbar
        stats={stats}
        completedTasksCount={completedTasksCount}
        totalTasksCount={tasks.length}
        readiness={readiness}
        onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        onToggleGermanMode={toggleLocale}
        germanMode={germanMode}
      />

      <div className="flex flex-1 relative">
        <Sidebar
          activeSection={activeSection}
          setActiveSection={setActiveSection}
          missionRemaining={uncompletedTasksCount}
          isOpenOnMobile={isMobileMenuOpen}
          setIsOpenOnMobile={setIsMobileMenuOpen}
        />

        <main className="flex-1 p-4 md:p-5 lg:p-6 overflow-y-auto max-w-7xl mx-auto w-full">
          {activeSection === 'dashboard' && (
            <Dashboard
              stats={stats}
              tasks={tasks}
              vocabList={vocabList}
              onToggleTask={handleToggleTask}
              onNavigate={handleNavigate}
              onStartFocus={() => setFocusOpen(true)}
            />
          )}

          {activeSection === 'learn' && (
            <LearnHub
              key={learnTool}
              initialTool={learnTool}
              vocabList={vocabList}
              onToggleMastered={handleToggleVocabMastered}
              grammarTopics={grammarTopics}
              ragResources={ragResources}
            />
          )}

          {activeSection === 'speak' && (
            <SpeakHub
              onMinutesLogged={(mins) =>
                setStats((s) => ({ ...s, speakingMinutes: s.speakingMinutes + mins }))
              }
            />
          )}

          {activeSection === 'career' && (
            <div className="space-y-5">
              <header className="space-y-1">
                <h2 className="text-xl font-bold text-[var(--text)]">{t('career.title')}</h2>
                <p className="text-sm text-[var(--text-muted)]">{t('career.subtitle')}</p>
              </header>
              <CareerHub />
            </div>
          )}

          {activeSection === 'progress' && (
            <ProgressHub stats={stats} tasks={tasks} vocabList={vocabList} />
          )}
        </main>
      </div>

      <FocusMode
        open={focusOpen}
        onClose={() => setFocusOpen(false)}
        onComplete={() =>
          setStats((s) => ({ ...s, speakingMinutes: s.speakingMinutes + 25, streakDays: s.streakDays + (s.streakDays < 1 ? 1 : 0) }))
        }
      />
    </div>
  );
};

export const App: React.FC = () => (
  <ThemeProvider>
    <LocaleProvider>
      <AppShell />
    </LocaleProvider>
  </ThemeProvider>
);

export default App;
