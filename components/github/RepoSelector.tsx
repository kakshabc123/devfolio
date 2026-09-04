'use client';

import { useMemo, useState } from 'react';
import { Star, GitFork, Check, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { AnalyzedRepo } from '@/types/resume';

type SortKey = 'updated' | 'stars' | 'language' | 'name';

export function RepoSelector({
  analyzed,
  notice,
  onConfirm,
  onBack
}: {
  analyzed: AnalyzedRepo[];
  notice: string | null;
  onConfirm: (selected: Set<number>) => void;
  onBack: () => void;
}) {
  const [sortKey, setSortKey] = useState<SortKey>('updated');
  const [languageFilter, setLanguageFilter] = useState<string>('all');
  const [selected, setSelected] = useState<Set<number>>(new Set());

  const languages = useMemo(() => {
    const set = new Set<string>();
    analyzed.forEach((a) => a.repo.language && set.add(a.repo.language));
    return Array.from(set).sort();
  }, [analyzed]);

  const sorted = useMemo(() => {
    let list = [...analyzed];
    if (languageFilter !== 'all') list = list.filter((a) => a.repo.language === languageFilter);
    switch (sortKey) {
      case 'stars':
        list.sort((a, b) => b.repo.stargazersCount - a.repo.stargazersCount);
        break;
      case 'language':
        list.sort((a, b) => (a.repo.language || '').localeCompare(b.repo.language || ''));
        break;
      case 'name':
        list.sort((a, b) => a.repo.name.localeCompare(b.repo.name));
        break;
      case 'updated':
      default:
        list.sort((a, b) => new Date(b.repo.updatedAt).getTime() - new Date(a.repo.updatedAt).getTime());
    }
    return list;
  }, [analyzed, sortKey, languageFilter]);

  function toggle(id: number) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  if (analyzed.length === 0) {
    return (
      <div className="space-y-4">
        <div className="flex items-start gap-2 rounded-md bg-muted p-3 text-sm">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{notice || 'No repositories were found for this account.'}</span>
        </div>
        <Button variant="outline" onClick={onBack}>
          Try a different username
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {notice ? (
        <div className="flex items-start gap-2 rounded-md bg-muted p-3 text-sm">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {selected.size} of {analyzed.length} selected — pick the projects you want on your resume.
        </p>
        <div className="flex gap-2">
          <Select value={sortKey} onChange={(e) => setSortKey(e.target.value as SortKey)} className="w-40">
            <option value="updated">Recently updated</option>
            <option value="stars">Stars</option>
            <option value="language">Language</option>
            <option value="name">Name</option>
          </Select>
          <Select value={languageFilter} onChange={(e) => setLanguageFilter(e.target.value)} className="w-36">
            <option value="all">All languages</option>
            {languages.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="max-h-[45vh] space-y-2 overflow-y-auto pr-1">
        {sorted.map((a) => {
          const isSelected = selected.has(a.repo.id);
          return (
            <button
              key={a.repo.id}
              onClick={() => toggle(a.repo.id)}
              type="button"
              className={cn(
                'w-full rounded-lg border p-3 text-left transition-colors',
                isSelected ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted'
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold">{a.repo.name}</p>
                  <p className="text-xs text-muted-foreground">{a.category}</p>
                </div>
                <div
                  className={cn(
                    'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border',
                    isSelected ? 'border-primary bg-primary text-primary-foreground' : 'border-border'
                  )}
                >
                  {isSelected ? <Check className="h-3.5 w-3.5" /> : null}
                </div>
              </div>
              {a.repo.description ? <p className="mt-1 text-xs text-muted-foreground">{a.repo.description}</p> : null}
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {a.technologies.slice(0, 6).map((t) => (
                  <Badge key={t.name} variant="secondary">
                    {t.name}
                  </Badge>
                ))}
                <span className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-0.5">
                    <Star className="h-3 w-3" /> {a.repo.stargazersCount}
                  </span>
                  <span className="flex items-center gap-0.5">
                    <GitFork className="h-3 w-3" /> {a.repo.forksCount}
                  </span>
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex justify-between border-t border-border pt-3">
        <Button variant="outline" onClick={onBack}>
          Back
        </Button>
        <Button onClick={() => onConfirm(selected)} disabled={selected.size === 0}>
          Add {selected.size || ''} to Resume
        </Button>
      </div>
    </div>
  );
}
