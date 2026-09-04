'use client';

import { useState } from 'react';
import { Github, Loader2, X, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useResumeStore } from '@/lib/resume/store';
import { RepoSelector } from './RepoSelector';
import type { AnalyzedRepo, GithubProfile, GithubRepo, SkillCategory } from '@/types/resume';

interface ImportApiResponse {
  profile: GithubProfile;
  repos: GithubRepo[];
  notice?: string;
  error?: string;
}

export function ImportPanel({ onClose }: { onClose: () => void }) {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [step, setStep] = useState<'input' | 'select'>('input');
  const [profile, setProfile] = useState<GithubProfile | null>(null);
  const [analyzed, setAnalyzed] = useState<AnalyzedRepo[]>([]);
  const [skillCategories, setSkillCategories] = useState<SkillCategory[]>([]);

  const setGithubImportResult = useResumeStore((s) => s.setGithubImportResult);

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    if (!username.trim()) return;
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch('/api/github', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username })
      });
      const data: ImportApiResponse = await res.json();
      if (!res.ok) {
        setError(data.error || 'Something went wrong importing from GitHub.');
        return;
      }
      if (data.notice) setNotice(data.notice);

      // Run the deterministic analysis pipeline client-side using the
      // already-fetched repo data (keeps the API route lean and lets
      // us reuse the same analyze functions used elsewhere).
      const { analyzeRepos, buildSkillCategories } = await import('@/lib/github/analyze');
      const analyzedRepos = analyzeRepos(data.repos);
      const skills = buildSkillCategories(data.repos);

      setProfile(data.profile);
      setAnalyzed(analyzedRepos);
      setSkillCategories(skills);
      setStep('select');
    } catch {
      setError('Could not reach the server. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }

  function handleConfirmSelection(selectedRepoIds: Set<number>) {
    if (!profile) return;
    const chosen = analyzed.filter((a) => selectedRepoIds.has(a.repo.id));
    const projects = chosen.map((a) => ({ ...a.suggestedProject, selected: true }));

    const store = useResumeStore.getState();
    setGithubImportResult(profile, analyzed, skillCategories);
    // Merge selected projects into the resume (avoid clobbering any manual projects).
    const existingIds = new Set(store.resume.projects.map((p) => p.id));
    const newProjects = projects.filter((p) => !existingIds.has(p.id));
    useResumeStore.setState((s) => ({
      resume: { ...s.resume, projects: [...s.resume.projects, ...newProjects] }
    }));
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 print:hidden">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg bg-background shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <Github className="h-5 w-5" />
            <h2 className="text-base font-semibold">Import from GitHub</h2>
          </div>
          <button onClick={onClose} className="rounded-md p-1 hover:bg-muted" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {step === 'input' ? (
            <form onSubmit={handleAnalyze} className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Enter a public GitHub username or profile URL. DevFolio only reads public data — never your
                password or private repositories.
              </p>
              <div className="flex gap-2">
                <Input
                  autoFocus
                  placeholder="e.g. octocat or https://github.com/octocat"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
                <Button type="submit" disabled={loading}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Analyze'}
                </Button>
              </div>
              {error ? (
                <div className="flex items-start gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              ) : null}
              {loading ? (
                <p className="text-sm text-muted-foreground">
                  Fetching repositories, reading languages, dependency files, and READMEs… this can take a moment for
                  accounts with many repos.
                </p>
              ) : null}
            </form>
          ) : (
            <RepoSelector analyzed={analyzed} notice={notice} onConfirm={handleConfirmSelection} onBack={() => setStep('input')} />
          )}
        </div>
      </div>
    </div>
  );
}
