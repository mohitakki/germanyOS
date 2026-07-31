export type Locale = 'en' | 'de';

type Dict = Record<string, string>;

const en: Dict = {
  'nav.dashboard': 'Dashboard',
  'nav.learn': 'Learn',
  'nav.speak': 'Speak',
  'nav.career': 'Career',
  'nav.progress': 'Progress',
  'nav.motto': 'If it does not help you reach Germany, it does not exist.',
  'nav.menu': 'Menu',

  'brand.subtitle': 'Job-ready for Germany',
  'brand.badge': 'Essentialist',

  'mission.label': "Today's Mission",
  'mission.tasks': '{done} of {total} tasks',
  'mission.empty': 'No tasks yet. Add one essential action for today.',
  'mission.doThis': 'Do this next',
  'mission.ignore': 'Ignore everything else today.',
  'mission.start': 'Start',
  'mission.done': 'Done',
  'mission.complete': 'Mission complete. Rest or park new ideas.',

  'coach.morning': 'Good morning, {name}.',
  'coach.afternoon': 'Good afternoon, {name}.',
  'coach.evening': 'Good evening, {name}.',
  'coach.yesterday': 'Yesterday',
  'coach.todayFocus': "Today's Focus",
  'coach.focusDefault': 'Practice speaking for 15 minutes.',

  'stats.readiness': 'Germany Readiness',
  'stats.level': 'CEFR Level',
  'stats.streak': 'Learning Streak',
  'stats.streakDays': '{n} days',
  'stats.vocabA1': 'A1 Vocabulary',
  'stats.vocabOf': '{n} / {total}',
  'stats.todayWords': "Today's Words",

  'reflection.title': 'Daily Reflection',
  'reflection.prompt': 'What can you say NO to today?',
  'reflection.hint': 'Essentialism: protect the one thing that matters.',

  'roadmap.title': 'Germany Readiness Roadmap',
  'roadmap.subtitle': 'Language path to interview-ready.',

  'parking.title': 'Idea Parking Lot',
  'parking.placeholder': 'Park an idea (Rust, startup, YouTube…)',
  'parking.add': 'Park it',
  'parking.empty': 'No parked ideas. Distractions? Park it here.',
  'parking.hint': 'Parked ideas stay hidden from your mission until you review them.',
  'parking.review': 'Review later',

  'focus.start': 'Start 25-min German Session',
  'focus.active': 'Focus Mode',
  'focus.remaining': '{m}:{s} remaining',
  'focus.end': 'End session',
  'focus.hint': 'One timer. One language. Nothing else.',
  'focus.done': 'Session complete. Log speaking or continue your mission.',

  'learn.title': 'Learn',
  'learn.subtitle': 'Vocabulary, grammar, writing, tutor — one place.',
  'learn.vocab': 'Vocabulary',
  'learn.grammar': 'Grammar',
  'learn.writing': 'Writing',
  'learn.tutor': 'AI Tutor',
  'learn.knowledge': 'Knowledge',

  'speak.title': 'Speak',
  'speak.subtitle': 'Fluency for interviews and daily life in Germany.',

  'career.title': 'Career',
  'career.subtitle': 'JD Intelligence, visa, salary, interviews — only what moves you to Germany.',

  'progress.title': 'Progress',
  'progress.subtitle': 'Readiness score and the path ahead. No vanity metrics.',

  'germanMode.on': 'German Mode',
  'germanMode.off': 'EN',
  'germanMode.aria': 'Toggle German immersion mode',

  'yesterday.grammar': 'Grammar',
  'yesterday.vocab': 'Vocabulary',
  'yesterday.speaking': 'Speaking',
};

const de: Dict = {
  'nav.dashboard': 'Übersicht',
  'nav.learn': 'Lernen',
  'nav.speak': 'Sprechen',
  'nav.career': 'Karriere',
  'nav.progress': 'Fortschritt',
  'nav.motto': 'Wenn es nicht nach Deutschland hilft, existiert es nicht.',
  'nav.menu': 'Menü',

  'brand.subtitle': 'Jobbereit für Deutschland',
  'brand.badge': 'Essentialist',

  'mission.label': 'Heutige Mission',
  'mission.tasks': '{done} von {total} Aufgaben',
  'mission.empty': 'Noch keine Aufgaben. Füge eine wesentliche Aktion hinzu.',
  'mission.doThis': 'Als Nächstes',
  'mission.ignore': 'Ignoriere heute alles andere.',
  'mission.start': 'Starten',
  'mission.done': 'Erledigt',
  'mission.complete': 'Mission erledigt. Pausiere oder parke neue Ideen.',

  'coach.morning': 'Guten Morgen, {name}.',
  'coach.afternoon': 'Guten Tag, {name}.',
  'coach.evening': 'Guten Abend, {name}.',
  'coach.yesterday': 'Gestern',
  'coach.todayFocus': 'Heutiger Fokus',
  'coach.focusDefault': 'Übe 15 Minuten Sprechen.',

  'stats.readiness': 'Deutschland-Bereitschaft',
  'stats.level': 'GER-Niveau',
  'stats.streak': 'Lernserie',
  'stats.streakDays': '{n} Tage',
  'stats.vocabA1': 'A1 Wortschatz',
  'stats.vocabOf': '{n} / {total}',
  'stats.todayWords': 'Heutige Wörter',

  'reflection.title': 'Tägliche Reflexion',
  'reflection.prompt': 'Wozu kannst du heute NEIN sagen?',
  'reflection.hint': 'Essentialismus: schütze das Eine, das zählt.',

  'roadmap.title': 'Deutschland-Bereitschaft Roadmap',
  'roadmap.subtitle': 'Sprachweg bis zur Interviewreife.',

  'parking.title': 'Ideen-Parkplatz',
  'parking.placeholder': 'Idee parken (Rust, Startup, YouTube…)',
  'parking.add': 'Parken',
  'parking.empty': 'Keine geparkten Ideen. Ablenkung? Hier parken.',
  'parking.hint': 'Geparkte Ideen bleiben unsichtbar, bis du sie prüfst.',
  'parking.review': 'Später prüfen',

  'focus.start': '25-Min-Deutsch-Session starten',
  'focus.active': 'Fokusmodus',
  'focus.remaining': '{m}:{s} übrig',
  'focus.end': 'Session beenden',
  'focus.hint': 'Ein Timer. Eine Sprache. Nichts anderes.',
  'focus.done': 'Session fertig. Sprechen loggen oder Mission fortsetzen.',

  'learn.title': 'Lernen',
  'learn.subtitle': 'Wortschatz, Grammatik, Schreiben, Tutor — an einem Ort.',
  'learn.vocab': 'Wortschatz',
  'learn.grammar': 'Grammatik',
  'learn.writing': 'Schreiben',
  'learn.tutor': 'KI-Tutor',
  'learn.knowledge': 'Wissen',

  'speak.title': 'Sprechen',
  'speak.subtitle': 'Flüssigkeit für Interviews und Alltag in Deutschland.',

  'career.title': 'Karriere',
  'career.subtitle': 'JD Intelligence, Visum, Gehalt, Interviews — nur was dich nach Deutschland bringt.',

  'progress.title': 'Fortschritt',
  'progress.subtitle': 'Bereitschaftswert und der Weg. Keine Eitelkeitsmetriken.',

  'germanMode.on': 'Deutschmodus',
  'germanMode.off': 'EN',
  'germanMode.aria': 'Deutschmodus umschalten',

  'yesterday.grammar': 'Grammatik',
  'yesterday.vocab': 'Wortschatz',
  'yesterday.speaking': 'Sprechen',
};

const dictionaries: Record<Locale, Dict> = { en, de };

export function t(locale: Locale, key: string, vars?: Record<string, string | number>): string {
  let text = dictionaries[locale][key] || dictionaries.en[key] || key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.replace(`{${k}}`, String(v));
    }
  }
  return text;
}
