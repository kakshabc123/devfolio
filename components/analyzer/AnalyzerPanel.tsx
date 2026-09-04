'use client';

import { useMemo, useState } from 'react';
import { AlertCircle, AlertTriangle, Info, Sparkles, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useResumeStore } from '@/lib/resume/store';
import { analyzeResume } from '@/lib/resume/analyzer';
import { cn } from '@/lib/utils';

const SEVERITY_ICON = { error: AlertCircle, warning: AlertTriangle, info: Info } as const;
const SEVERITY_COLOR = {
  error: 'text-destructive',
  warning: 'text-amber-600',
  info: 'text-blue-600'
} as const;

export function AnalyzerPanel() {
  const resume = useResumeStore((s) => s.resume);
  const result = useMemo(() => analyzeResume(resume), [resume]);
  const [suggestions, setSuggestions] = useState<string[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAiSuggestions() {
    setLoading(true);
    setError(null);
    try {
      const resumeText = [
        resume.summary,
        ...resume.experience.map((e) => `${e.position} at ${e.company}: ${e.description} ${e.achievements.join(' ')}`),
        ...resume.projects.map((p) => `${p.name}: ${p.description}`)
      ].join('\n');
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'suggest-improvements', payload: { resumeText } })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not generate suggestions.');
        return;
      }
      setSuggestions(data.result);
    } catch {
      setError('Could not reach the AI service.');
    } finally {
      setLoading(false);
    }
  }

  const scoreColor = result.score >= 80 ? 'text-emerald-600' : result.score >= 50 ? 'text-amber-600' : 'text-destructive';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Resume Analyzer</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          A heuristic quality check — not a proprietary or guaranteed ATS score. Use it to catch obvious gaps before
          exporting.
        </p>
      </div>

      <div className="flex items-center gap-4 rounded-lg border border-border p-4">
        <div className={cn('text-4xl font-bold', scoreColor)}>{result.score}</div>
        <div>
          <p className="text-sm font-semibold">ATS Compatibility (heuristic)</p>
          <p className="text-xs text-muted-foreground">
            {result.actionVerbCount} action verb{result.actionVerbCount === 1 ? '' : 's'} detected ·{' '}
            {result.weakVerbCount} weak phrase{result.weakVerbCount === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-semibold">Issues & Suggestions</h3>
        {result.issues.length === 0 ? (
          <p className="text-sm text-muted-foreground">No issues detected — nice work.</p>
        ) : (
          result.issues.map((issue) => {
            const Icon = SEVERITY_ICON[issue.severity];
            return (
              <div key={issue.id} className="flex items-start gap-2 rounded-md border border-border p-3">
                <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', SEVERITY_COLOR[issue.severity])} />
                <div>
                  <p className="text-sm font-medium">
                    <span className="text-muted-foreground">[{issue.section}]</span> {issue.message}
                  </p>
                  <p className="text-xs text-muted-foreground">{issue.suggestion}</p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {result.wordFrequency.length > 0 ? (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold">Frequently Repeated Words</h3>
          <div className="flex flex-wrap gap-1.5">
            {result.wordFrequency.map((w) => (
              <span key={w.word} className="rounded-full bg-muted px-2 py-0.5 text-xs">
                {w.word} × {w.count}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      <div className="space-y-2 border-t border-border pt-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">AI Wording Suggestions</h3>
          <Button variant="outline" size="sm" onClick={handleAiSuggestions} disabled={loading}>
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            Ask Ollama
          </Button>
        </div>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        {suggestions ? (
          <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
            {suggestions.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
