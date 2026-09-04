'use client';

import { Plus, Trash2, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { useResumeStore } from '@/lib/resume/store';

export function EducationForm() {
  const education = useResumeStore((s) => s.resume.education);
  const addEducation = useResumeStore((s) => s.addEducation);
  const updateEducation = useResumeStore((s) => s.updateEducation);
  const removeEducation = useResumeStore((s) => s.removeEducation);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Education</h2>
        <Button size="sm" onClick={() => addEducation()}>
          <Plus className="h-4 w-4" />
          Add Education
        </Button>
      </div>
      {education.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No education added yet.
        </div>
      ) : (
        <div className="space-y-3">
          {education.map((ed) => (
            <Card key={ed.id}>
              <CardContent className="space-y-3 pt-4">
                <div className="flex justify-end gap-1">
                  <button onClick={() => updateEducation(ed.id, { hidden: !ed.hidden })} className="rounded p-1 hover:bg-muted">
                    {ed.hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                  <button onClick={() => removeEducation(ed.id)} className="rounded p-1 text-destructive hover:bg-destructive/10">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Institution</Label>
                    <Input value={ed.institution} onChange={(e) => updateEducation(ed.id, { institution: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Degree</Label>
                    <Input value={ed.degree} onChange={(e) => updateEducation(ed.id, { degree: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Field of Study</Label>
                    <Input value={ed.field} onChange={(e) => updateEducation(ed.id, { field: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>GPA</Label>
                    <Input value={ed.gpa} onChange={(e) => updateEducation(ed.id, { gpa: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Start</Label>
                    <Input type="month" value={ed.startDate} onChange={(e) => updateEducation(ed.id, { startDate: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>End</Label>
                    <Input type="month" value={ed.endDate} onChange={(e) => updateEducation(ed.id, { endDate: e.target.value })} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Relevant Coursework (comma-separated)</Label>
                  <Input
                    value={ed.coursework.join(', ')}
                    onChange={(e) => updateEducation(ed.id, { coursework: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) })}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
