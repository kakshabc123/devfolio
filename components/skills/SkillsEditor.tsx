'use client';

import { useState } from 'react';
import { Eye, EyeOff, Trash2, Plus, Pencil, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useResumeStore } from '@/lib/resume/store';

const CATEGORY_OPTIONS = ['Languages', 'Frameworks', 'Databases', 'AI / ML', 'Developer Tools', 'Cloud / Deployment', 'Other'];

const CONFIDENCE_LABEL: Record<string, string> = { high: 'High', medium: 'Medium', low: 'Low' };
const CONFIDENCE_VARIANT: Record<string, 'success' | 'warning' | 'secondary'> = {
  high: 'success',
  medium: 'warning',
  low: 'secondary'
};

export function SkillsEditor() {
  const skills = useResumeStore((s) => s.resume.skills);
  const toggleSkillHidden = useResumeStore((s) => s.toggleSkillHidden);
  const removeSkill = useResumeStore((s) => s.removeSkill);
  const renameSkill = useResumeStore((s) => s.renameSkill);
  const addManualSkill = useResumeStore((s) => s.addManualSkill);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState(CATEGORY_OPTIONS[0]);

  function startEdit(id: string, name: string) {
    setEditingId(id);
    setEditValue(name);
  }

  function commitEdit(categoryId: string, skillId: string) {
    if (editValue.trim()) renameSkill(categoryId, skillId, editValue.trim());
    setEditingId(null);
  }

  function handleAddManual(e: React.FormEvent) {
    e.preventDefault();
    if (!newSkillName.trim()) return;
    addManualSkill(newSkillCategory, newSkillName.trim());
    setNewSkillName('');
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Technical Skills</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Detected from your GitHub repositories with evidence-based confidence. Edit, hide, or add skills manually
          — everything here is fully under your control.
        </p>
      </div>

      {skills.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No skills yet. Import from GitHub to auto-detect skills, or add them manually below.
        </div>
      ) : (
        <div className="space-y-5">
          {skills.map((category) => (
            <div key={category.id}>
              <h3 className="mb-2 text-sm font-semibold text-muted-foreground">{category.name}</h3>
              <div className="space-y-1.5">
                {category.skills.map((skill) => (
                  <div
                    key={skill.id}
                    className={cn(
                      'flex items-center gap-2 rounded-md border border-border px-3 py-2',
                      skill.hidden && 'opacity-50'
                    )}
                  >
                    {editingId === skill.id ? (
                      <Input
                        autoFocus
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && commitEdit(category.id, skill.id)}
                        className="h-7 flex-1"
                      />
                    ) : (
                      <span className="flex-1 text-sm font-medium">{skill.name}</span>
                    )}

                    {skill.source === 'github' ? (
                      <>
                        <span className="text-xs text-muted-foreground">
                          {skill.repoCount} repo{skill.repoCount === 1 ? '' : 's'}
                        </span>
                        <Badge variant={CONFIDENCE_VARIANT[skill.confidence]}>{CONFIDENCE_LABEL[skill.confidence]}</Badge>
                      </>
                    ) : (
                      <Badge variant="outline">Manual</Badge>
                    )}

                    <button
                      onClick={() =>
                        editingId === skill.id ? commitEdit(category.id, skill.id) : startEdit(skill.id, skill.name)
                      }
                      className="rounded p-1 text-muted-foreground hover:bg-muted"
                      title="Rename"
                    >
                      {editingId === skill.id ? <Check className="h-3.5 w-3.5" /> : <Pencil className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      onClick={() => toggleSkillHidden(category.id, skill.id)}
                      className="rounded p-1 text-muted-foreground hover:bg-muted"
                      title={skill.hidden ? 'Show on resume' : 'Hide from resume'}
                    >
                      {skill.hidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      onClick={() => removeSkill(category.id, skill.id)}
                      className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      title="Remove"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleAddManual} className="flex items-end gap-2 border-t border-border pt-4">
        <div className="flex-1 space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">Skill name</label>
          <Input placeholder="e.g. GraphQL" value={newSkillName} onChange={(e) => setNewSkillName(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">Category</label>
          <Select value={newSkillCategory} onChange={(e) => setNewSkillCategory(e.target.value)} className="w-44">
            {CATEGORY_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </div>
        <Button type="submit">
          <Plus className="h-4 w-4" />
          Add Skill
        </Button>
      </form>
    </div>
  );
}
