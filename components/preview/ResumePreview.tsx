'use client';

import { useResumeStore } from '@/lib/resume/store';
import { ClassicTemplate } from '@/components/templates/ClassicTemplate';
import { ModernTemplate } from '@/components/templates/ModernTemplate';
import { MinimalTemplate } from '@/components/templates/MinimalTemplate';
import { Select } from '@/components/ui/select';
import type { TemplateId } from '@/types/resume';

const TEMPLATES: { id: TemplateId; label: string }[] = [
  { id: 'modern', label: 'Modern' },
  { id: 'classic', label: 'Classic' },
  { id: 'minimal', label: 'Minimal' }
];

export function ResumePreview() {
  const resume = useResumeStore((s) => s.resume);
  const setTemplate = useResumeStore((s) => s.setTemplate);
  const updateSettings = useResumeStore((s) => s.updateSettings);

  const TemplateComponent =
    resume.settings.template === 'classic' ? ClassicTemplate : resume.settings.template === 'minimal' ? MinimalTemplate : ModernTemplate;

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center justify-between border-b border-border bg-card px-4 py-2 print:hidden">
        <span className="text-sm font-medium text-muted-foreground">Live Preview</span>
        <div className="flex items-center gap-2">
          <Select value={resume.settings.template} onChange={(e) => setTemplate(e.target.value as TemplateId)} className="w-32">
            {TEMPLATES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </Select>
          <Select value={resume.settings.pageSize} onChange={(e) => updateSettings({ pageSize: e.target.value as 'A4' | 'Letter' })} className="w-24">
            <option value="A4">A4</option>
            <option value="Letter">Letter</option>
          </Select>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto bg-neutral-100 p-6">
        <div id="devfolio-print-area" className="mx-auto shadow-lg" style={{ width: resume.settings.pageSize === 'A4' ? '210mm' : '8.5in' }}>
          <TemplateComponent resume={resume} />
        </div>
      </div>
    </div>
  );
}
