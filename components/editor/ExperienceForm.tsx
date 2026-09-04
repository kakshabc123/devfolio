'use client';

import { useState } from 'react';
import { Plus, Trash2, ChevronUp, ChevronDown, Eye, EyeOff, Sparkles, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent } from '@/components/ui/card';
import { useResumeStore } from '@/lib/resume/store';
import type { Experience } from '@/types/resume';

function ExperienceItem({ exp, index, total }: { exp: Experience; index: number; total: number }) {
  const updateExperience = useResumeStore((s) => s.updateExperience);
  const removeExperience = useResumeStore((s) => s.removeExperience);
  const reorderExperience = useResumeStore((s) => s.reorderExperience);
  const [generating, setGenerating] = useState(false);

  async function handleGenerateBullets() {
    setGenerating(true);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'experience-bullets',
          payload: {
            position: exp.position,
            company: exp.company,
            rawDescription: exp.description,
            technologies: exp.technologies
          }
        })
      });
      const data = await res.json();
      if (res.ok) updateExperience(exp.id, { achievements: data.result });
      else alert(data.error || 'Could not generate bullets.');
    } catch {
      alert('Could not reach the AI service.');
    } finally {
      setGenerating(false);
    }
  }

  return (
    <Card>
      <CardContent className="space-y-3 pt-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">Experience {index + 1}</span>
          <div className="flex items-center gap-1">
            <button disabled={index === 0} onClick={() => reorderExperience(index, index - 1)} className="rounded p-1 hover:bg-muted disabled:opacity-30">
              <ChevronUp className="h-4 w-4" />
            </button>
            <button disabled={index === total - 1} onClick={() => reorderExperience(index, index + 1)} className="rounded p-1 hover:bg-muted disabled:opacity-30">
              <ChevronDown className="h-4 w-4" />
            </button>
            <button onClick={() => updateExperience(exp.id, { hidden: !exp.hidden })} className="rounded p-1 hover:bg-muted" title="Hide/show">
              {exp.hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
            <button onClick={() => removeExperience(exp.id)} className="rounded p-1 text-destructive hover:bg-destructive/10">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Position</Label>
            <Input value={exp.position} onChange={(e) => updateExperience(exp.id, { position: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label>Company</Label>
            <Input value={exp.company} onChange={(e) => updateExperience(exp.id, { company: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label>Location</Label>
            <Input value={exp.location} onChange={(e) => updateExperience(exp.id, { location: e.target.value })} />
          </div>
          <div className="flex items-end gap-3">
            <div className="flex-1 space-y-1.5">
              <Label>Start</Label>
              <Input type="month" value={exp.startDate} onChange={(e) => updateExperience(exp.id, { startDate: e.target.value })} />
            </div>
            <div className="flex-1 space-y-1.5">
              <Label>End</Label>
              <Input
                type="month"
                value={exp.endDate}
                disabled={exp.current}
                onChange={(e) => updateExperience(exp.id, { endDate: e.target.value })}
              />
            </div>
            <div className="flex items-center gap-2 pb-1.5">
              <Switch checked={exp.current} onCheckedChange={(v) => updateExperience(exp.id, { current: v })} />
              <span className="whitespace-nowrap text-xs text-muted-foreground">Current</span>
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Notes / Description</Label>
          <Textarea
            rows={2}
            placeholder="Brief context about your role — used as the basis for AI-generated bullets."
            value={exp.description}
            onChange={(e) => updateExperience(exp.id, { description: e.target.value })}
          />
        </div>

        <div className="space-y-1.5">
          <Label>Technologies (comma-separated)</Label>
          <Input
            value={exp.technologies.join(', ')}
            onChange={(e) => updateExperience(exp.id, { technologies: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) })}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label>Achievements / Bullets</Label>
            <Button variant="outline" size="sm" onClick={handleGenerateBullets} disabled={generating}>
              {generating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
              Generate with AI
            </Button>
          </div>
          <Textarea
            rows={4}
            placeholder="One bullet per line"
            value={exp.achievements.join('\n')}
            onChange={(e) => updateExperience(exp.id, { achievements: e.target.value.split('\n') })}
          />
        </div>
      </CardContent>
    </Card>
  );
}

export function ExperienceForm() {
  const experience = useResumeStore((s) => s.resume.experience);
  const addExperience = useResumeStore((s) => s.addExperience);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Work Experience</h2>
        <Button size="sm" onClick={() => addExperience()}>
          <Plus className="h-4 w-4" />
          Add Experience
        </Button>
      </div>
      {experience.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No work experience added yet.
        </div>
      ) : (
        <div className="space-y-3">
          {experience.map((exp, i) => (
            <ExperienceItem key={exp.id} exp={exp} index={i} total={experience.length} />
          ))}
        </div>
      )}
    </div>
  );
}
