// Heuristic resume analyzer. This is NOT a real ATS scoring engine —
// the UI must always present it as a heuristic (see requirement #12).

import type { AnalyzerIssue, AnalyzerResult, Resume } from '@/types/resume';

const ACTION_VERBS = [
  'built', 'built', 'designed', 'developed', 'led', 'created', 'implemented', 'launched',
  'optimized', 'automated', 'architected', 'reduced', 'increased', 'improved', 'shipped',
  'migrated', 'refactored', 'deployed', 'mentored', 'collaborated', 'delivered', 'integrated',
  'debugged', 'scaled', 'streamlined'
];

const WEAK_VERBS = ['helped', 'worked on', 'was responsible for', 'assisted', 'participated in', 'involved in'];

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'to', 'of', 'in', 'on', 'for', 'with', 'is', 'are', 'was',
  'were', 'i', 'my', 'this', 'that', 'as', 'at', 'by', 'it', 'be', 'we', 'our'
]);

function pushIssue(issues: AnalyzerIssue[], issue: Omit<AnalyzerIssue, 'id'>) {
  issues.push({ id: `${issue.section}-${issues.length}`, ...issue });
}

export function analyzeResume(resume: Resume): AnalyzerResult {
  const issues: AnalyzerIssue[] = [];
  let score = 100;

  // Missing sections
  if (!resume.summary.trim()) {
    pushIssue(issues, {
      severity: 'warning',
      section: 'Summary',
      message: 'No professional summary.',
      suggestion: 'Add a 2-3 sentence summary highlighting your role and top skills.'
    });
    score -= 8;
  }
  if (resume.skills.every((c) => c.skills.every((s) => s.hidden)) || resume.skills.length === 0) {
    pushIssue(issues, {
      severity: 'error',
      section: 'Skills',
      message: 'No visible technical skills.',
      suggestion: 'Import from GitHub or add skills manually — this section is heavily scanned by ATS.'
    });
    score -= 15;
  }
  const visibleProjects = resume.projects.filter((p) => p.selected && !p.hidden);
  const visibleExperience = resume.experience.filter((e) => !e.hidden);
  if (visibleProjects.length === 0 && visibleExperience.length === 0) {
    pushIssue(issues, {
      severity: 'error',
      section: 'Experience/Projects',
      message: 'No experience or projects included.',
      suggestion: 'Select at least a few strong GitHub projects or add work experience.'
    });
    score -= 20;
  }
  if (resume.education.length === 0) {
    pushIssue(issues, {
      severity: 'info',
      section: 'Education',
      message: 'No education listed.',
      suggestion: 'Add your degree or relevant coursework if applicable.'
    });
    score -= 3;
  }

  // Weak descriptions
  const allDescriptions = [
    ...visibleExperience.map((e) => e.description),
    ...visibleProjects.map((p) => p.description)
  ].filter(Boolean);

  let weakVerbCount = 0;
  let actionVerbCount = 0;
  for (const text of allDescriptions) {
    const lower = text.toLowerCase();
    for (const weak of WEAK_VERBS) {
      if (lower.includes(weak)) weakVerbCount += 1;
    }
    for (const strong of ACTION_VERBS) {
      if (lower.includes(strong)) actionVerbCount += 1;
    }
    if (text.trim().split(/\s+/).length < 6) {
      pushIssue(issues, {
        severity: 'warning',
        section: 'Descriptions',
        message: `A description is very short: "${text.slice(0, 40)}${text.length > 40 ? '…' : ''}"`,
        suggestion: 'Expand to explain what you built, how, and its impact.'
      });
      score -= 2;
    }
  }
  if (weakVerbCount > 0) {
    pushIssue(issues, {
      severity: 'info',
      section: 'Wording',
      message: `Found ${weakVerbCount} instance(s) of weak phrasing (e.g. "helped", "worked on").`,
      suggestion: 'Replace with strong action verbs like "built", "led", "optimized".'
    });
    score -= Math.min(10, weakVerbCount * 2);
  }

  // Missing measurable impact
  const hasNumbers = allDescriptions.some((t) => /\d/.test(t));
  if (allDescriptions.length > 0 && !hasNumbers) {
    pushIssue(issues, {
      severity: 'warning',
      section: 'Impact',
      message: 'No measurable impact detected (numbers, percentages, metrics).',
      suggestion: 'Where honestly possible, quantify impact (e.g. users, performance, scale).'
    });
    score -= 6;
  }

  // Repeated words
  const wordCounts = new Map<string, number>();
  const allText = [resume.summary, ...allDescriptions].join(' ').toLowerCase();
  for (const raw of allText.split(/[^a-z0-9+.#]+/)) {
    const word = raw.trim();
    if (word.length < 4 || STOP_WORDS.has(word)) continue;
    wordCounts.set(word, (wordCounts.get(word) ?? 0) + 1);
  }
  const wordFrequency = Array.from(wordCounts.entries())
    .map(([word, count]) => ({ word, count }))
    .filter((w) => w.count >= 3)
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);
  if (wordFrequency.length > 0) {
    pushIssue(issues, {
      severity: 'info',
      section: 'Wording',
      message: `Repeated word(s): ${wordFrequency.slice(0, 3).map((w) => w.word).join(', ')}.`,
      suggestion: 'Vary word choice to keep descriptions engaging and specific.'
    });
    score -= Math.min(6, wordFrequency.length);
  }

  // Formatting / length
  const totalSections =
    Number(!!resume.summary) +
    Number(resume.skills.length > 0) +
    Number(visibleExperience.length > 0) +
    Number(visibleProjects.length > 0) +
    Number(resume.education.length > 0);
  if (totalSections <= 1) {
    pushIssue(issues, {
      severity: 'error',
      section: 'Formatting',
      message: 'Resume is too sparse to be effective.',
      suggestion: 'Fill in more sections before exporting — an ATS and a recruiter both need substance to parse.'
    });
    score -= 10;
  }
  if (!resume.personal.email) {
    pushIssue(issues, {
      severity: 'error',
      section: 'Personal',
      message: 'No contact email provided.',
      suggestion: 'Add an email address — most ATS systems require one to file the application.'
    });
    score -= 10;
  }

  score = Math.max(0, Math.min(100, Math.round(score)));

  return {
    score,
    issues,
    wordFrequency,
    weakVerbCount,
    actionVerbCount
  };
}
