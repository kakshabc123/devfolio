'use client';

import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useResumeStore } from '@/lib/resume/store';

const FIELDS: { key: keyof ReturnType<typeof useResumeStore.getState>['resume']['personal']; label: string; placeholder: string }[] = [
  { key: 'name', label: 'Full Name', placeholder: 'Jane Doe' },
  { key: 'title', label: 'Title', placeholder: 'Software Developer' },
  { key: 'email', label: 'Email', placeholder: 'jane@example.com' },
  { key: 'phone', label: 'Phone', placeholder: '+1 555 123 4567' },
  { key: 'location', label: 'Location', placeholder: 'San Francisco, CA' },
  { key: 'portfolioUrl', label: 'Portfolio', placeholder: 'https://jane.dev' },
  { key: 'githubUrl', label: 'GitHub URL', placeholder: 'https://github.com/janedoe' },
  { key: 'linkedinUrl', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/janedoe' }
];

export function PersonalForm() {
  const personal = useResumeStore((s) => s.resume.personal);
  const updatePersonal = useResumeStore((s) => s.updatePersonal);

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Personal Information</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {FIELDS.map((field) => (
          <div key={field.key} className="space-y-1.5">
            <Label htmlFor={field.key}>{field.label}</Label>
            <Input
              id={field.key}
              placeholder={field.placeholder}
              value={personal[field.key] ?? ''}
              onChange={(e) => updatePersonal({ [field.key]: e.target.value })}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
