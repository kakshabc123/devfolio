'use client';

import { useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useResumeStore } from '@/lib/resume/store';

export function SummaryForm() {
  const summary = useResumeStore((s) => s.resume.summary);
  const updateSummary = useResumeStore((s) => s.updateSummary);
  const personal = useResumeStore((s) => s.resume.personal);
  const skills = useResumeStore((s) => s.resume.skills);
  const projects = useResumeStore((s) => s.resume.projects);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGenerate() {
    setGenerating(true);
    setError(null);
    try {
      const topSkills = skills
        .flatMap((c) => c.skills)
        .filter((s) => !s.hidden)
        .sort((a, b) => b.repoCount - a.repoCount)
        .slice(0, 6)
        .map((s) => s.name);
      const notableProjects = projects
        .filter((p) => p.selected && !p.hidden)
        .slice(0, 3)
        .map((p) => p.name);

      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'summary',
          payload: { title: personal.title, topSkills, notableProjects }
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not generate a summary.');
        return;
      }
      updateSummary(data.result);
    } catch {
      setError('Could not reach the AI service.');
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Professional Summary</h2>
        <Button variant="outline" size="sm" onClick={handleGenerate} disabled={generating}>
          {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          Generate with AI
        </Button>
      </div>
      <Textarea
        rows={5}
        placeholder="A concise 2-3 sentence summary of who you are as a developer…"
        value={summary}
        onChange={(e) => updateSummary(e.target.value)}
      />
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <p className="text-xs text-muted-foreground">
        AI generation uses your local Ollama instance and only rewrites information already in your resume — it
        never invents skills or experience.
      </p>
    </div>
  );
}
