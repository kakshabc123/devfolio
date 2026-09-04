'use client';

import { useState } from 'react';
import { Plus, Trash2, ChevronUp, ChevronDown, Eye, EyeOff, Sparkles, Loader2, Github, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { useResumeStore } from '@/lib/resume/store';
import type { Project } from '@/types/resume';

function ProjectItem({ project, index, total }: { project: Project; index: number; total: number }) {
  const updateProject = useResumeStore((s) => s.updateProject);
  const removeProject = useResumeStore((s) => s.removeProject);
  const reorderProjects = useResumeStore((s) => s.reorderProjects);
  const [generating, setGenerating] = useState(false);

  async function handleGenerateDescription() {
    setGenerating(true);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'project-description',
          payload: { name: project.name, rawDescription: project.description, technologies: project.technologies }
        })
      });
      const data = await res.json();
      if (res.ok) updateProject(project.id, { description: data.result });
      else alert(data.error || 'Could not generate a description.');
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
          <div className="flex items-center gap-2">
            {project.fromGithub ? (
              <Badge variant="secondary">
                <Github className="mr-1 h-3 w-3" /> From GitHub
              </Badge>
            ) : (
              <Badge variant="outline">Manual</Badge>
            )}
          </div>
          <div className="flex items-center gap-1">
            <button disabled={index === 0} onClick={() => reorderProjects(index, index - 1)} className="rounded p-1 hover:bg-muted disabled:opacity-30">
              <ChevronUp className="h-4 w-4" />
            </button>
            <button disabled={index === total - 1} onClick={() => reorderProjects(index, index + 1)} className="rounded p-1 hover:bg-muted disabled:opacity-30">
              <ChevronDown className="h-4 w-4" />
            </button>
            <button onClick={() => updateProject(project.id, { hidden: !project.hidden })} className="rounded p-1 hover:bg-muted" title="Hide/show">
              {project.hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
            <button onClick={() => removeProject(project.id)} className="rounded p-1 text-destructive hover:bg-destructive/10">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex-1 space-y-1.5">
            <Label>Project Name</Label>
            <Input value={project.name} onChange={(e) => updateProject(project.id, { name: e.target.value })} />
          </div>
          <div className="flex items-center gap-2 pt-5">
            <Switch checked={project.selected} onCheckedChange={(v) => updateProject(project.id, { selected: v })} />
            <span className="whitespace-nowrap text-xs text-muted-foreground">On resume</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Live URL</Label>
            <Input value={project.url} onChange={(e) => updateProject(project.id, { url: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label>GitHub URL</Label>
            <div className="flex items-center gap-1">
              <Input value={project.githubUrl} onChange={(e) => updateProject(project.id, { githubUrl: e.target.value })} />
              {project.githubUrl ? (
                <a href={project.githubUrl} target="_blank" rel="noreferrer" className="shrink-0 rounded p-1.5 hover:bg-muted">
                  <ExternalLink className="h-4 w-4" />
                </a>
              ) : null}
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label>Description</Label>
            <Button variant="outline" size="sm" onClick={handleGenerateDescription} disabled={generating}>
              {generating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
              Generate with AI
            </Button>
          </div>
          <Textarea rows={2} value={project.description} onChange={(e) => updateProject(project.id, { description: e.target.value })} />
        </div>

        <div className="space-y-1.5">
          <Label>Technologies (comma-separated)</Label>
          <Input
            value={project.technologies.join(', ')}
            onChange={(e) => updateProject(project.id, { technologies: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) })}
          />
        </div>

        <div className="space-y-1.5">
          <Label>Highlights (one per line)</Label>
          <Textarea
            rows={3}
            value={project.highlights.join('\n')}
            onChange={(e) => updateProject(project.id, { highlights: e.target.value.split('\n') })}
          />
        </div>

        {project.fromGithub ? (
          <p className="text-xs text-muted-foreground">
            {project.stars} stars · {project.forks} forks · category: {project.category}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}

export function ProjectsForm() {
  const projects = useResumeStore((s) => s.resume.projects);
  const addProject = useResumeStore((s) => s.addProject);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Projects</h2>
        <Button size="sm" onClick={() => addProject()}>
          <Plus className="h-4 w-4" />
          Add Project
        </Button>
      </div>
      {projects.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No projects yet. Import from GitHub or add one manually.
        </div>
      ) : (
        <div className="space-y-3">
          {projects.map((p, i) => (
            <ProjectItem key={p.id} project={p} index={i} total={projects.length} />
          ))}
        </div>
      )}
    </div>
  );
}
