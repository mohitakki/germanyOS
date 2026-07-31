import { loadLastAnalysis } from '../services/jdIntelligenceService';

/** Pull JD Intelligence signals into the unified Germany Readiness score. */
export function loadJdReadinessExtras(): {
  jdMatch?: number;
  resumeMatch?: number;
  projects?: number;
} {
  const analysis = loadLastAnalysis();
  if (!analysis) return {};
  return {
    jdMatch: analysis.matchScore?.overall,
    resumeMatch: analysis.resumeAnalysis?.resumeMatchScore,
    projects: analysis.germanyReadiness?.factors?.projects,
  };
}
