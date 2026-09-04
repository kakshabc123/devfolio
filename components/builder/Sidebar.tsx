'use client';

import {
  User,
  FileText,
  Sparkles,
  Briefcase,
  FolderGit2,
  GraduationCap,
  Award,
  Trophy,
  BarChart3
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useResumeStore } from '@/lib/resume/store';

const SECTIONS = [
  { id: 'personal', label: 'Personal', icon: User },
  { id: 'summary', label: 'Summary', icon: FileText },
  { id: 'skills', label: 'Skills', icon: Sparkles },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'certifications', label: 'Certifications', icon: Award },
  { id: 'achievements', label: 'Achievements', icon: Trophy },
  { id: 'analyzer', label: 'Resume Analyzer', icon: BarChart3 }
] as const;

export function Sidebar() {
  const activeSection = useResumeStore((s) => s.activeSection);
  const setActiveSection = useResumeStore((s) => s.setActiveSection);

  return (
    <nav className="flex h-full w-56 shrink-0 flex-col gap-0.5 border-r border-border bg-card p-3">
      <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Resume Sections
      </p>
      {SECTIONS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => setActiveSection(id)}
          className={cn(
            'flex items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm font-medium transition-colors',
            activeSection === id ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-muted'
          )}
        >
          <Icon className="h-4 w-4 shrink-0" />
          {label}
        </button>
      ))}
    </nav>
  );
}
