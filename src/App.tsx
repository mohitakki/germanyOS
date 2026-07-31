import React, { useState, useEffect } from 'react';
import type { NavTab, UserStats, MissionTask, VocabWord, GrammarTopic, RAGResource } from './types';
import { loadStats, saveStats, loadTasks, saveTasks, loadVocab, saveVocab, loadGrammar, loadRAGResources } from './services/storageService';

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

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [stats, setStats] = useState<UserStats>(loadStats);
  const [tasks, setTasks] = useState<MissionTask[]>(loadTasks);
  const [vocabList, setVocabList] = useState<VocabWord[]>(loadVocab);
  const [grammarTopics] = useState<GrammarTopic[]>(loadGrammar);
  const [ragResources] = useState<RAGResource[]>(loadRAGResources);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    saveStats(stats);
  }, [stats]);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    saveVocab(vocabList);
  }, [vocabList]);

  const handleToggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleToggleVocabMastered = (vocabId: string) => {
    setVocabList((prev) =>
      prev.map((v) => (v.id === vocabId ? { ...v, mastered: !v.mastered } : v))
    );
    const newMastered = vocabList.filter(v => v.mastered).length;
    setStats((prev) => ({ ...prev, vocabLearned: newMastered * 10 + 400 }));
  };

  const completedTasksCount = tasks.filter(t => t.completed).length;
  const uncompletedTasksCount = tasks.length - completedTasksCount;

  return (
    <div className="min-h-screen bg-[#0b0f17] text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950">
      {/* Top Status & Streak Header */}
      <Navbar 
        stats={stats}
        completedTasksCount={completedTasksCount}
        totalTasksCount={tasks.length}
        onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      />

      <div className="flex flex-1 relative">
        {/* Essentialist Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          uncompletedTasksCount={uncompletedTasksCount}
          isOpenOnMobile={isMobileMenuOpen}
          setIsOpenOnMobile={setIsMobileMenuOpen}
        />

        {/* Main Content Workspace */}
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

          {activeTab === 'speaking' && <SpeakingPractice />}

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

export default App;
