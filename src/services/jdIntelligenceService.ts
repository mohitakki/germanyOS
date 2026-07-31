import type { JDAnalysis, JDHistoryItem, MultiJdInsights } from '../types/jdIntelligence';

const BACKEND_API_URL =
  import.meta.env.VITE_BACKEND_API_URL ||
  (import.meta.env.PROD ? '/api' : 'http://localhost:8000/api');

const HISTORY_KEY = 'germany_os_jd_history';
const LAST_ANALYSIS_KEY = 'germany_os_jd_last_analysis';

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(`${BACKEND_API_URL}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers || {}),
      },
    });
    if (!res.ok) {
      console.warn(`JD API ${path} failed:`, res.status);
      return null;
    }
    return (await res.json()) as T;
  } catch (err) {
    console.warn(`JD API ${path} unavailable:`, err);
    return null;
  }
}

export function loadLocalJdHistory(): JDHistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (raw) return JSON.parse(raw) as JDHistoryItem[];
  } catch {
    /* ignore */
  }
  return [];
}

export function saveLocalJdHistory(items: JDHistoryItem[]): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, 50)));
  } catch {
    /* ignore */
  }
}

export function loadLastAnalysis(): JDAnalysis | null {
  try {
    const raw = localStorage.getItem(LAST_ANALYSIS_KEY);
    if (raw) return JSON.parse(raw) as JDAnalysis;
  } catch {
    /* ignore */
  }
  return null;
}

export function saveLastAnalysis(analysis: JDAnalysis): void {
  try {
    localStorage.setItem(LAST_ANALYSIS_KEY, JSON.stringify(analysis));
    const history = loadLocalJdHistory();
    const item: JDHistoryItem = {
      id: analysis.id,
      matchScore: analysis.matchScore.overall,
      resumeMatchScore: analysis.resumeAnalysis.resumeMatchScore,
      germanyReadiness: analysis.germanyReadiness.score,
      source: analysis.source,
      createdAt: analysis.createdAt,
      jobTitle: analysis.extraction.jobTitle,
      company: analysis.extraction.company,
      location: analysis.extraction.location,
      analysis,
    };
    const next = [item, ...history.filter((h) => h.id !== item.id)].slice(0, 50);
    saveLocalJdHistory(next);
  } catch {
    /* ignore */
  }
}

/** Offline heuristic analyzer used when the API is unreachable. */
export function analyzeJdOffline(jdTexts: string[], resumeText = ''): JDAnalysis {
  const text = jdTexts.join('\n\n');
  const catalog: Record<string, string[]> = {
    React: ['react'],
    TypeScript: ['typescript'],
    'Node.js': ['node'],
    Docker: ['docker'],
    AWS: ['aws'],
    PostgreSQL: ['postgres'],
    Testing: ['test', 'jest', 'pytest'],
    'CI/CD': ['ci/cd', 'github actions'],
    Python: ['python'],
    Kubernetes: ['kubernetes', 'k8s'],
  };
  const hay = text.toLowerCase();
  const skills = Object.keys(catalog).filter((k) => catalog[k].some((a) => hay.includes(a)));
  const resumeHay = resumeText.toLowerCase();
  const breakdown = skills.map((skill) => {
    const aliases = catalog[skill];
    const inResume = aliases.some((a) => resumeHay.includes(a));
    const common = ['React', 'TypeScript', 'Node.js'].includes(skill);
    return { skill, score: inResume ? 92 : common ? 78 : 32 };
  });
  breakdown.push({ skill: 'German', score: hay.includes('german') || hay.includes('deutsch') ? 55 : 70 });
  breakdown.push({ skill: 'Interview Readiness', score: 62 });
  const overall = Math.round(breakdown.reduce((s, b) => s + b.score, 0) / Math.max(1, breakdown.length));
  const strong = breakdown.filter((b) => b.score >= 75 && b.skill !== 'German' && b.skill !== 'Interview Readiness').map((b) => b.skill);
  const improve = breakdown.filter((b) => b.score >= 40 && b.score < 75 && b.skill !== 'German' && b.skill !== 'Interview Readiness').map((b) => b.skill);
  const missing = breakdown.filter((b) => b.score < 40 && b.skill !== 'German' && b.skill !== 'Interview Readiness').map((b) => b.skill);
  const priority = [...missing, ...improve];
  const titleLine = text.trim().split('\n')[0]?.slice(0, 80) || 'Software Engineer';

  return {
    id: `offline_${Date.now()}`,
    createdAt: new Date().toISOString(),
    source: 'offline',
    extraction: {
      jobTitle: titleLine,
      company: 'Not specified',
      location: hay.includes('berlin') ? 'Berlin' : 'Germany',
      seniority: hay.includes('senior') ? 'Senior' : 'Mid-level',
      requiredExperience: 'Not specified',
      requiredSkills: skills.filter((s) => !['AWS', 'Kubernetes'].includes(s)),
      preferredSkills: skills.filter((s) => ['AWS', 'Kubernetes'].includes(s)),
      softSkills: ['Communication', 'Ownership'],
      languages: hay.includes('german') || hay.includes('deutsch') ? ['German (Mentioned)', 'English (Mentioned)'] : ['English (Mentioned)'],
      germanRequirement: hay.includes('german') || hay.includes('deutsch') ? 'Mentioned' : 'Not specified',
      englishRequirement: 'Mentioned',
      technologies: skills.filter((s) => ['React', 'TypeScript', 'Node.js', 'Python'].includes(s)),
      frameworks: skills.filter((s) => s === 'React'),
      database: skills.filter((s) => s === 'PostgreSQL'),
      cloud: skills.filter((s) => s === 'AWS'),
      devops: skills.filter((s) => ['Docker', 'CI/CD', 'Kubernetes'].includes(s)),
      testing: skills.filter((s) => s === 'Testing'),
      aiMl: [],
    },
    matchScore: { overall, breakdown, interviewReadiness: 62 },
    skillGap: { alreadyStrong: strong, needsImprovement: improve, missing, priorityOrder: priority },
    learningRoadmap: priority.slice(0, 4).map((focus, i) => ({
      week: i + 1,
      focus,
      why: `${focus} appears in this JD — closing it raises your match score.`,
      tasks: [`Study core ${focus}`, `Ship a mini demo with ${focus}`],
    })),
    interviewQuestions: {
      React: skills.includes('React') ? ['How do you optimize React re-renders for this product?'] : [],
      Backend: skills.includes('Node.js') || skills.includes('Python') ? ['Design a REST API for this domain.'] : [],
      Database: skills.includes('PostgreSQL') ? ['How would you index the hottest queries?'] : [],
      'System Design': ['Design a scalable architecture matching this JD stack.'],
      Behavioral: ['Why Germany, and why this company?'],
      German: hay.includes('german') || hay.includes('deutsch') ? ['Stellen Sie sich bitte kurz vor.'] : [],
    },
    resumeAnalysis: {
      resumeMatchScore: resumeText ? Math.max(30, 90 - missing.length * 12) : 45,
      missingKeywords: missing,
      weakExperience: [resumeText ? 'Quantify impact with metrics tied to this JD.' : 'Paste a Lebenslauf for precise ATS scoring.'],
      weakProjects: [missing[0] ? `Add a project showcasing ${missing[0]}.` : 'Highlight production ownership.'],
      atsSuggestions: missing.slice(0, 6).map((k) => `Include keyword: ${k}`),
    },
    coverLetter:
      `Sehr geehrte Damen und Herren,\n\nI am applying for the ${titleLine} role. ` +
      `I can substantiate experience with ${strong.slice(0, 3).join(', ') || 'core engineering skills'}. ` +
      (missing.length ? `I am actively deepening ${missing.slice(0, 2).join(' and ')} to match your stack. ` : '') +
      `I want to contribute to Germany's engineering ecosystem.\n\nMit freundlichen Grüßen\n[Your Name]`,
    dailyMission: {
      title: priority[0] ? `Learn ${priority[0]}` : 'Polish Lebenslauf keywords',
      reason: priority[0]
        ? `Closing '${priority[0]}' is the highest-leverage gap for this JD.`
        : 'Skills already align — strengthen ATS keywords next.',
      skill: priority[0] || 'Resume',
    },
    germanyReadiness: {
      score: Math.round(overall * 0.4 + 55 * 0.6),
      factors: {
        germanLevel: 55,
        codingSkills: overall,
        jdMatch: overall,
        resume: resumeText ? 70 : 40,
        projects: 50,
        interview: 62,
        applications: 40,
        consistency: 50,
      },
    },
    jdCount: jdTexts.length,
    jdTexts,
    resumeProvided: Boolean(resumeText.trim()),
  };
}

export async function analyzeJobDescriptions(input: {
  jdTexts: string[];
  resumeText?: string;
  resumeLabel?: string;
  profileSkills?: string[];
}): Promise<JDAnalysis> {
  const payload = {
    jdTexts: input.jdTexts,
    resumeText: input.resumeText || '',
    resumeLabel: input.resumeLabel || 'Lebenslauf',
    profileSkills: input.profileSkills || [],
    persist: true,
  };

  const data = await apiFetch<JDAnalysis>('/career/jd/analyze', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  if (data?.matchScore && data?.extraction) {
    saveLastAnalysis(data);
    return data;
  }

  const offline = analyzeJdOffline(input.jdTexts, input.resumeText || '');
  if (input.jdTexts.length > 1) {
    offline.multiJd = await aggregateJobDescriptions(input.jdTexts);
  }
  saveLastAnalysis(offline);
  return offline;
}

export async function aggregateJobDescriptions(jdTexts: string[]): Promise<MultiJdInsights> {
  const data = await apiFetch<MultiJdInsights>('/career/jd/aggregate', {
    method: 'POST',
    body: JSON.stringify({ jdTexts }),
  });
  if (data?.technologyFrequency) return data;

  // local frequency fallback
  const catalog = ['React', 'TypeScript', 'Node.js', 'Docker', 'AWS', 'PostgreSQL', 'Testing', 'Python', 'CI/CD'];
  const n = Math.max(1, jdTexts.length);
  const technologyFrequency = catalog
    .map((skill) => {
      const count = jdTexts.filter((t) => t.toLowerCase().includes(skill.toLowerCase().replace('.js', ''))).length;
      return { skill, count, frequency: Math.round((count / n) * 100) };
    })
    .filter((x) => x.count > 0)
    .sort((a, b) => b.frequency - a.frequency);

  return {
    jdCount: n,
    technologyFrequency,
    topRequiredSkills: technologyFrequency.slice(0, 10),
    topNiceToHaveSkills: technologyFrequency.filter((t) => ['AWS', 'Docker', 'CI/CD'].includes(t.skill)).slice(0, 10),
    topSoftSkills: [
      { skill: 'Communication', frequency: 100, count: n },
      { skill: 'Ownership', frequency: 80, count: Math.max(1, n - 1) },
    ],
  };
}

export async function fetchJdHistory(): Promise<JDHistoryItem[]> {
  const data = await apiFetch<{ items: JDHistoryItem[] }>('/career/jd/history?limit=30');
  if (data?.items?.length) {
    saveLocalJdHistory(data.items);
    return data.items;
  }
  return loadLocalJdHistory();
}
