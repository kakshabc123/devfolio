// Orchestrates the deterministic pipeline:
// GitHub API -> repo metadata -> dependency/file analysis ->
// technology detection -> structured project + skill data.
//
// This module never calls the AI. AI (Ollama) only rewrites text that
// is already backed by this deterministic output — see lib/ollama/client.ts
// and the architecture rule in the project README.

import { v4 as uuid } from 'uuid';
import type { AnalyzedRepo, GithubRepo, Skill, SkillCategory } from '@/types/resume';
import { detectTechnologies, categorizeRepo } from '@/lib/skills/detect';

export function analyzeRepo(repo: GithubRepo): AnalyzedRepo {
  const technologies = detectTechnologies([repo]);
  const category = categorizeRepo(technologies, repo.topics);

  return {
    repo,
    technologies,
    category,
    suggestedProject: {
      id: uuid(),
      name: repo.name,
      description: repo.description || '',
      technologies: technologies.map((t) => t.name),
      url: repo.homepage || '',
      githubUrl: repo.htmlUrl,
      highlights: [],
      category,
      stars: repo.stargazersCount,
      forks: repo.forksCount,
      updatedAt: repo.updatedAt,
      fromGithub: true,
      selected: false,
      hidden: false
    }
  };
}

export function analyzeRepos(repos: GithubRepo[]): AnalyzedRepo[] {
  return repos
    .filter((r) => !r.archived)
    .map(analyzeRepo)
    .sort((a, b) => new Date(b.repo.updatedAt).getTime() - new Date(a.repo.updatedAt).getTime());
}

/** Aggregate technology detection across ALL repos into resume Skill entries. */
export function buildSkillCategories(repos: GithubRepo[]): SkillCategory[] {
  const detected = detectTechnologies(repos);
  const byCategory = new Map<string, Skill[]>();

  for (const tech of detected) {
    const skill: Skill = {
      id: uuid(),
      name: tech.name,
      category: tech.category,
      repoCount: tech.repos.length,
      confidence: tech.confidence,
      source: 'github',
      hidden: false
    };
    const list = byCategory.get(tech.category) ?? [];
    list.push(skill);
    byCategory.set(tech.category, list);
  }

  const order = ['Languages', 'Frameworks', 'Databases', 'AI / ML', 'Developer Tools', 'Cloud / Deployment', 'Other'];
  return order
    .filter((cat) => byCategory.has(cat))
    .map((cat) => ({
      id: uuid(),
      name: cat,
      skills: (byCategory.get(cat) ?? []).sort((a, b) => b.repoCount - a.repoCount)
    }));
}
