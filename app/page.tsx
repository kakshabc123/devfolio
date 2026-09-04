'use client';

import { useState } from 'react';
import { Header } from '@/components/builder/Header';
import { Sidebar } from '@/components/builder/Sidebar';
import { ImportPanel } from '@/components/github/ImportPanel';
import { ResumePreview } from '@/components/preview/ResumePreview';
import { PersonalForm } from '@/components/editor/PersonalForm';
import { SummaryForm } from '@/components/editor/SummaryForm';
import { SkillsEditor } from '@/components/skills/SkillsEditor';
import { ExperienceForm } from '@/components/editor/ExperienceForm';
import { ProjectsForm } from '@/components/editor/ProjectsForm';
import { EducationForm } from '@/components/editor/EducationForm';
import { CertificationsForm } from '@/components/editor/CertificationsForm';
import { AchievementsForm } from '@/components/editor/AchievementsForm';
import { AnalyzerPanel } from '@/components/analyzer/AnalyzerPanel';
import { useResumeStore } from '@/lib/resume/store';
import { LayoutPanelLeft, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';

const SECTION_COMPONENTS: Record<string, React.ComponentType> = {
  personal: PersonalForm,
  summary: SummaryForm,
  skills: SkillsEditor,
  experience: ExperienceForm,
  projects: ProjectsForm,
  education: EducationForm,
  certifications: CertificationsForm,
  achievements: AchievementsForm,
  analyzer: AnalyzerPanel
};

export default function Home() {
  const [importOpen, setImportOpen] = useState(false);
  const [mobileView, setMobileView] = useState<'editor' | 'preview'>('editor');
  const activeSection = useResumeStore((s) => s.activeSection);

  const ActiveComponent = SECTION_COMPONENTS[activeSection] ?? PersonalForm;

  return (
    <div className="flex h-screen flex-col">
      <Header onOpenImport={() => setImportOpen(true)} />

      {/* Mobile editor/preview toggle */}
      <div className="flex border-b border-border bg-card md:hidden print:hidden">
        <button
          onClick={() => setMobileView('editor')}
          className={cn(
            'flex flex-1 items-center justify-center gap-1.5 py-2 text-sm font-medium',
            mobileView === 'editor' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground'
          )}
        >
          <LayoutPanelLeft className="h-4 w-4" /> Editor
        </button>
        <button
          onClick={() => setMobileView('preview')}
          className={cn(
            'flex flex-1 items-center justify-center gap-1.5 py-2 text-sm font-medium',
            mobileView === 'preview' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground'
          )}
        >
          <Eye className="h-4 w-4" /> Preview
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div className={cn('md:flex', mobileView === 'editor' ? 'flex' : 'hidden')}>
          <Sidebar />
        </div>

        <main className={cn('flex-1 overflow-y-auto p-6 print:hidden', mobileView === 'editor' ? 'block' : 'hidden md:block')}>
          <div className="mx-auto max-w-3xl">
            <ActiveComponent />
          </div>
        </main>

        <div className={cn('flex-1 border-l border-border print:border-0', mobileView === 'preview' ? 'block' : 'hidden md:block')}>
          <ResumePreview />
        </div>
      </div>

      {importOpen ? <ImportPanel onClose={() => setImportOpen(false)} /> : null}
    </div>
  );
}
