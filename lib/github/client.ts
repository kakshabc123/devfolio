// Thin client for the public GitHub REST API. No authentication is
// required; if a GITHUB_TOKEN is present in the server environment it
// is used only to raise the unauthenticated rate limit (60/hr -> 5000/hr).
// DevFolio never asks users for GitHub passwords or private tokens.

import type { GithubProfile, GithubRepo, PackageFileFinding } from '@/types/resume';

const GITHUB_API = 'https://api.github.com';

export class GithubApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    this.name = 'GithubApiError';
  }
}

function authHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28'
  };
  const token = process.env.GITHUB_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

async function githubFetch(path: string): Promise<Response> {
  const res = await fetch(`${GITHUB_API}${path}`, { headers: authHeaders(), cache: 'no-store' });
  if (res.status === 404) {
    throw new GithubApiError('GitHub user or resource not found.', 404);
  }
  if (res.status === 403) {
    const remaining = res.headers.get('x-ratelimit-remaining');
    if (remaining === '0') {
      throw new GithubApiError(
        'GitHub API rate limit exceeded. Add a GITHUB_TOKEN to .env.local to raise the limit, or try again later.',
        403
      );
    }
    throw new GithubApiError('GitHub API request was forbidden.', 403);
  }
  if (!res.ok) {
    throw new GithubApiError(`GitHub API error (${res.status})`, res.status);
  }
  return res;
}

export async function fetchGithubProfile(username: string): Promise<GithubProfile> {
  const res = await githubFetch(`/users/${encodeURIComponent(username)}`);
  const data = await res.json();
  return {
    login: data.login,
    name: data.name,
    bio: data.bio,
    avatarUrl: data.avatar_url,
    htmlUrl: data.html_url,
    blog: data.blog || null,
    location: data.location,
    publicRepos: data.public_repos ?? 0,
    followers: data.followers ?? 0
  };
}

interface RawRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  topics: string[];
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  fork: boolean;
  archived: boolean;
}

export async function fetchGithubRepos(username: string): Promise<RawRepo[]> {
  const repos: RawRepo[] = [];
  let page = 1;
  // Cap at 200 repos (2 pages) to keep import fast; users can still add
  // anything manually. Most portfolios don't need more than this anyway.
  while (page <= 2) {
    const res = await githubFetch(
      `/users/${encodeURIComponent(username)}/repos?per_page=100&page=${page}&sort=updated`
    );
    const data: RawRepo[] = await res.json();
    repos.push(...data);
    if (data.length < 100) break;
    page += 1;
  }
  return repos;
}

export async function fetchRepoLanguages(fullName: string): Promise<Record<string, number>> {
  try {
    const res = await githubFetch(`/repos/${fullName}/languages`);
    return await res.json();
  } catch {
    return {};
  }
}

export async function fetchReadme(fullName: string): Promise<string | null> {
  try {
    const res = await fetch(`${GITHUB_API}/repos/${fullName}/readme`, {
      headers: { ...authHeaders(), Accept: 'application/vnd.github.raw+json' },
      cache: 'no-store'
    });
    if (!res.ok) return null;
    const text = await res.text();
    return text.slice(0, 8000); // cap size, we only need it for tech detection
  } catch {
    return null;
  }
}

const PACKAGE_FILE_PATHS = [
  'package.json',
  'requirements.txt',
  'pyproject.toml',
  'Pipfile',
  'go.mod',
  'pom.xml',
  'build.gradle',
  'Gemfile',
  'composer.json',
  'Cargo.toml'
];

const MARKER_FILES = ['Dockerfile', 'docker-compose.yml', 'vercel.json', 'netlify.toml'];

async function fetchFileContent(fullName: string, path: string): Promise<string | null> {
  try {
    const res = await fetch(`${GITHUB_API}/repos/${fullName}/contents/${path}`, {
      headers: { ...authHeaders(), Accept: 'application/vnd.github.raw+json' },
      cache: 'no-store'
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

function extractDependencyNames(path: string, content: string): string[] {
  const names = new Set<string>();
  try {
    if (path === 'package.json') {
      const json = JSON.parse(content);
      Object.keys(json.dependencies || {}).forEach((n) => names.add(n));
      Object.keys(json.devDependencies || {}).forEach((n) => names.add(n));
    } else if (path === 'requirements.txt' || path === 'Pipfile') {
      content
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
        .forEach((line) => {
          const match = line.match(/^([A-Za-z0-9_.-]+)/);
          if (match) names.add(match[1]);
        });
    } else if (path === 'pyproject.toml') {
      const matches = content.matchAll(/["']([A-Za-z0-9_.-]+)["']\s*=/g);
      for (const m of matches) names.add(m[1]);
    } else if (path === 'Gemfile') {
      const matches = content.matchAll(/gem\s+["']([A-Za-z0-9_.-]+)["']/g);
      for (const m of matches) names.add(m[1]);
    } else if (path === 'composer.json') {
      const json = JSON.parse(content);
      Object.keys(json.require || {}).forEach((n) => names.add(n));
    } else if (path === 'Cargo.toml') {
      const matches = content.matchAll(/^\s*([A-Za-z0-9_-]+)\s*=/gm);
      for (const m of matches) names.add(m[1]);
    } else if (path === 'go.mod') {
      const matches = content.matchAll(/^\s*[\w./-]+\/([\w.-]+)\s+v[\d.]+/gm);
      for (const m of matches) names.add(m[1]);
    } else if (path === 'pom.xml') {
      const matches = content.matchAll(/<artifactId>([\w.-]+)<\/artifactId>/g);
      for (const m of matches) names.add(m[1]);
    }
  } catch {
    // Malformed dependency file — skip silently, this repo just yields no evidence from it.
  }
  return Array.from(names);
}

export async function fetchPackageFiles(fullName: string): Promise<PackageFileFinding[]> {
  const findings: PackageFileFinding[] = [];
  for (const path of PACKAGE_FILE_PATHS) {
    const content = await fetchFileContent(fullName, path);
    if (content) {
      findings.push({ path, dependencies: extractDependencyNames(path, content) });
    }
  }
  for (const marker of MARKER_FILES) {
    const content = await fetchFileContent(fullName, marker);
    if (content !== null) {
      findings.push({ path: marker, dependencies: [] });
    }
  }
  return findings;
}

export function toGithubRepo(
  raw: RawRepo,
  languages: Record<string, number>,
  readme: string | null,
  packageFiles: PackageFileFinding[]
): GithubRepo {
  return {
    id: raw.id,
    name: raw.name,
    fullName: raw.full_name,
    description: raw.description,
    htmlUrl: raw.html_url,
    homepage: raw.homepage,
    language: raw.language,
    languages,
    topics: raw.topics || [],
    stargazersCount: raw.stargazers_count,
    forksCount: raw.forks_count,
    updatedAt: raw.updated_at,
    fork: raw.fork,
    archived: raw.archived,
    readme,
    packageFiles
  };
}
