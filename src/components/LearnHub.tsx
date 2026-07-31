import React, { useState } from 'react';
import type { GrammarTopic, RAGResource, ToolId, VocabWord } from '../types';
import { useLocale } from '../context/LocaleContext';
import { VocabularySystem } from './VocabularySystem';
import { GrammarCoach } from './GrammarCoach';
import { WritingAssistant } from './WritingAssistant';
import { AITutor } from './AITutor';
import { KnowledgeBase } from './KnowledgeBase';

interface LearnHubProps {
  vocabList: VocabWord[];
  onToggleMastered: (id: string) => void;
  grammarTopics: GrammarTopic[];
  ragResources: RAGResource[];
  initialTool?: ToolId;
}

const TOOLS: { id: ToolId; labelKey: string }[] = [
  { id: 'vocab', labelKey: 'learn.vocab' },
  { id: 'grammar', labelKey: 'learn.grammar' },
  { id: 'writing', labelKey: 'learn.writing' },
  { id: 'tutor', labelKey: 'learn.tutor' },
  { id: 'rag', labelKey: 'learn.knowledge' },
];

export const LearnHub: React.FC<LearnHubProps> = ({
  vocabList,
  onToggleMastered,
  grammarTopics,
  ragResources,
  initialTool = 'vocab',
}) => {
  const { t } = useLocale();
  const [tool, setTool] = useState<ToolId>(
    TOOLS.some((x) => x.id === initialTool) ? initialTool : 'vocab'
  );

  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h2 className="text-xl font-bold text-[var(--text)]">{t('learn.title')}</h2>
        <p className="text-sm text-[var(--text-muted)]">{t('learn.subtitle')}</p>
      </header>

      <div className="flex gap-2 overflow-x-auto pb-1 touch-pan-x">
        {TOOLS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTool(item.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 min-h-[40px] border transition-all ${
              tool === item.id
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-500'
                : 'border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            {t(item.labelKey)}
          </button>
        ))}
      </div>

      {tool === 'vocab' && (
        <VocabularySystem vocabList={vocabList} onToggleMastered={onToggleMastered} />
      )}
      {tool === 'grammar' && <GrammarCoach topics={grammarTopics} />}
      {tool === 'writing' && <WritingAssistant />}
      {tool === 'tutor' && <AITutor />}
      {tool === 'rag' && <KnowledgeBase resources={ragResources} />}
    </div>
  );
};
