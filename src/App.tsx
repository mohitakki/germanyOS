import React, { useState, useEffect, useRef } from 'react';
import type { NavTab, UserStats, MissionTask, VocabWord, GrammarTopic, RAGResource } from './types';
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

import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { DailyMission } from './components/DailyMission';
import { AITutor } from './components/AITutor';
import { SpeakingPractice } from './components/SpeakingPractice';
import { VocabularySystem } from './components/VocabularySystem';
import { GrammarCoach } from './components/GrammarCoach';
import { WritingAssistant } from './components/WritingAssistant';
import { CareerHub } from './components/CareerHub';
import { KnowledgeBase } from './components/KnowledgeBase';
import { Analytics } from './components/Analytics';

const AppShell: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [stats, setStats] = useState<UserStats>(loadStats);
  const [tasks, setTasks] = useState<MissionTask[]>(loadTasks);
  const [vocabList, setVocabList] = useState<VocabWord[]>(loadVocab);
  const [grammarTopics, setGrammarTopics] = useState<GrammarTopic[]>(loadGrammar);
  const [ragResources, setRagResources] = useState<RAGResource[]>(loadRAGResources);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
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
      prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleToggleVocabMastered = (vocabId: string) => {
    setVocabList((prev) => {
      const next = prev.map((v) => (v.id === vocabId ? { ...v, mastered: !v.mastered } : v));
      const masteredCount = next.filter((v) => v.mastered).length;
      setStats((s) => ({ ...s, vocabLearned: masteredCount * 10 + 400 }));
      return next;
    });
  };

  const completedTasksCount = tasks.filter((t) => t.completed).length;
  const uncompletedTasksCount = tasks.length - completedTasksCount;

  return (
    <div className="app-shell min-h-screen flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950">
      <Navbar
        stats={stats}
        completedTasksCount={completedTasksCount}
        totalTasksCount={tasks.length}
        onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      />

      <div className="flex flex-1 relative">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          uncompletedTasksCount={uncompletedTasksCount}
          isOpenOnMobile={isMobileMenuOpen}
          setIsOpenOnMobile={setIsMobileMenuOpen}
        />

        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto max-w-7xl mx-auto w-full">
          {activeTab === 'dashboard' && (
            <Dashboard
              stats={stats}
              tasks={tasks}
              onToggleTask={handleToggleTask}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'mission' && (
            <DailyMission
              tasks={tasks}
              onToggleTask={handleToggleTask}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'tutor' && <AITutor />}

          {activeTab === 'speaking' && (
            <SpeakingPractice
              onMinutesLogged={(mins) =>
                setStats((s) => ({ ...s, speakingMinutes: s.speakingMinutes + mins }))
              }
            />
          )}

          {activeTab === 'vocab' && (
            <VocabularySystem
              vocabList={vocabList}
              onToggleMastered={handleToggleVocabMastered}
            />
          )}

          {activeTab === 'grammar' && <GrammarCoach topics={grammarTopics} />}

          {activeTab === 'writing' && <WritingAssistant />}

          {activeTab === 'career' && <CareerHub />}

          {activeTab === 'rag' && <KnowledgeBase resources={ragResources} />}

          {activeTab === 'analytics' && <Analytics stats={stats} />}
        </main>
      </div>
    </div>
  );
};

export const App: React.FC = () => (
  <ThemeProvider>
    <AppShell />
  </ThemeProvider>
);

export default App;
