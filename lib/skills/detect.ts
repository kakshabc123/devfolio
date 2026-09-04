// Evidence-based technology detection.
//
// Design principle (per project requirements): never claim a skill
// merely because a technology name appears once in an unrelated file.
// Every detected technology is backed by concrete evidence — a GitHub
// linguist language byte-count, a repo topic, a dependency-file
// entry, or a marker file — and confidence scales with how much
// independent evidence exists and across how many repos.

import type {
  DetectedTechnology,
  GithubRepo,
  SkillConfidence
} from '@/types/resume';
import { TECH_CATALOG, type CatalogEntry } from './catalog';

interface RepoEvidence {
  repoName: string;
  strongSignals: number; // language bytes present, marker file present
  weakSignals: number; // topic match, single dependency mention
}

function matchesRepo(entry: CatalogEntry, repo: GithubRepo): RepoEvidence | null {
  let strong = 0;
  let weak = 0;

  if (entry.languages) {
    const hasLanguage = entry.languages.some(
      (lang) => (repo.languages[lang] ?? 0) > 0 || repo.language === lang
    );
    if (hasLanguage) strong += 1;
  }

  if (entry.files) {
    const allDeps = repo.packageFiles.flatMap((f) => f.path);
    const hasFile = entry.files.some((f) => allDeps.includes(f));
    if (hasFile) strong += 1;
  }

  if (entry.packages) {
    const allDeps = repo.packageFiles.flatMap((f) => f.dependencies.map((d) => d.toLowerCase()));
    const hasPackage = entry.packages.some((p) => allDeps.includes(p.toLowerCase()));
    if (hasPackage) strong += 1;
  }

  if (entry.topics) {
    const hasTopic = entry.topics.some((t) => repo.topics.map((x) => x.toLowerCase()).includes(t));
    if (hasTopic) weak += 1;
  }

  if (strong === 0 && weak === 0) return null;
  return { repoName: repo.name, strongSignals: strong, weakSignals: weak };
}

function confidenceFor(evidences: RepoEvidence[]): SkillConfidence {
  const repoCount = evidences.length;
  const totalStrong = evidences.reduce((s, e) => s + e.strongSignals, 0);

  // High: strong evidence (a language or a real dependency/marker file)
  // present in 2+ repos, or strong evidence in a single repo plus topic
  // corroboration.
  if (totalStrong >= 2 && repoCount >= 2) return 'high';
  if (totalStrong >= 1 && repoCount >= 1 && evidences.some((e) => e.strongSignals >= 1)) {
    return repoCount >= 3 ? 'high' : 'medium';
  }
  // Only topic-level (weak) evidence, or a single ambiguous mention.
  return 'low';
}

export function detectTechnologies(repos: GithubRepo[]): DetectedTechnology[] {
  const active = repos.filter((r) => !r.fork || r.stargazersCount > 0);
  const results: DetectedTechnology[] = [];

  for (const entry of TECH_CATALOG) {
    const evidences: RepoEvidence[] = [];
    for (const repo of active) {
      const ev = matchesRepo(entry, repo);
      if (ev) evidences.push(ev);
    }
    if (evidences.length === 0) continue;

    // Guard against noise: a technology backed by nothing but a single
    // weak (topic-only) signal in a single repo is dropped rather than
    // surfaced as a claimed skill.
    const onlyWeak = evidences.every((e) => e.strongSignals === 0);
    if (onlyWeak && evidences.length < 2) continue;

    results.push({
      name: entry.name,
      category: entry.category,
      repos: evidences.map((e) => e.repoName),
      evidenceCount: evidences.reduce((s, e) => s + e.strongSignals + e.weakSignals, 0),
      confidence: confidenceFor(evidences)
    });
  }

  return results.sort((a, b) => b.repos.length - a.repos.length);
}

export function categorizeRepo(technologies: DetectedTechnology[], topics: string[]): string {
  const names = technologies.map((t) => t.name.toLowerCase());
  const topicSet = topics.map((t) => t.toLowerCase());

  const has = (...keys: string[]) => keys.some((k) => names.includes(k) || topicSet.includes(k));

  if (has('tensorflow', 'pytorch', 'scikit-learn', 'ollama', 'openai api', 'langchain', 'hugging face', 'nlp'))
    return 'AI / Machine Learning';
  if (has('flutter', 'swift', 'kotlin') || topicSet.some((t) => t.includes('mobile'))) return 'Mobile';
  if (has('react', 'next.js', 'vue', 'angular', 'svelte')) return 'Web / Frontend';
  if (has('fastapi', 'django', 'flask', 'express', 'nestjs', 'spring', '.net')) return 'Backend / API';
  if (has('docker', 'kubernetes', 'github actions')) return 'DevOps / Infrastructure';
  if (topicSet.some((t) => t.includes('cli') || t.includes('tool'))) return 'Developer Tools';
  return 'Software Project';
}
