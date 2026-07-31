export interface SkillScore {
  skill: string;
  score: number;
}

export interface JDExtraction {
  jobTitle: string;
  company: string;
  location: string;
  seniority: string;
  requiredExperience: string;
  requiredSkills: string[];
  preferredSkills: string[];
  softSkills: string[];
  languages: string[];
  germanRequirement: string;
  englishRequirement: string;
  technologies: string[];
  frameworks: string[];
  database: string[];
  cloud: string[];
  devops: string[];
  testing: string[];
  aiMl: string[];
}

export interface SkillGap {
  alreadyStrong: string[];
  needsImprovement: string[];
  missing: string[];
  priorityOrder: string[];
}

export interface RoadmapWeek {
  week: number;
  focus: string;
  why: string;
  tasks: string[];
}

export interface InterviewQuestions {
  React: string[];
  Backend: string[];
  Database: string[];
  'System Design': string[];
  Behavioral: string[];
  German: string[];
}

export interface ResumeAnalysis {
  resumeMatchScore: number;
  missingKeywords: string[];
  weakExperience: string[];
  weakProjects: string[];
  atsSuggestions: string[];
}

export interface DailyMissionJD {
  title: string;
  reason: string;
  skill: string;
}

export interface GermanyReadinessJD {
  score: number;
  factors: {
    germanLevel: number;
    codingSkills: number;
    jdMatch: number;
    resume: number;
    projects: number;
    interview: number;
    applications: number;
    consistency: number;
  };
}

export interface TechFrequencyItem {
  skill: string;
  frequency: number;
  count: number;
}

export interface MultiJdInsights {
  jdCount: number;
  technologyFrequency: TechFrequencyItem[];
  topRequiredSkills: TechFrequencyItem[];
  topNiceToHaveSkills: TechFrequencyItem[];
  topSoftSkills: TechFrequencyItem[];
}

export interface JDAnalysis {
  id: string;
  createdAt: string;
  source: 'claude' | 'gemini' | 'offline' | string;
  extraction: JDExtraction;
  matchScore: {
    overall: number;
    breakdown: SkillScore[];
    interviewReadiness: number;
  };
  skillGap: SkillGap;
  learningRoadmap: RoadmapWeek[];
  interviewQuestions: InterviewQuestions;
  resumeAnalysis: ResumeAnalysis;
  coverLetter: string;
  dailyMission: DailyMissionJD;
  germanyReadiness: GermanyReadinessJD;
  multiJd?: MultiJdInsights;
  jdCount?: number;
  jdTexts?: string[];
  resumeProvided?: boolean;
  persistedJdIds?: string[];
  resumeVersionId?: string | null;
}

export interface JDHistoryItem {
  id: string;
  matchScore: number;
  resumeMatchScore: number;
  germanyReadiness: number;
  source: string;
  createdAt: string;
  jobTitle?: string;
  company?: string;
  location?: string;
  analysis?: JDAnalysis;
}
