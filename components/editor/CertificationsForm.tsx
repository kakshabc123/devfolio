'use client';

import { Plus, Trash2, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { useResumeStore } from '@/lib/resume/store';

export function CertificationsForm() {
  const certifications = useResumeStore((s) => s.resume.certifications);
  const addCertification = useResumeStore((s) => s.addCertification);
  const updateCertification = useResumeStore((s) => s.updateCertification);
  const removeCertification = useResumeStore((s) => s.removeCertification);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Certifications</h2>
        <Button size="sm" onClick={() => addCertification()}>
          <Plus className="h-4 w-4" />
          Add Certification
        </Button>
      </div>
      {certifications.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No certifications added yet.
        </div>
      ) : (
        <div className="space-y-3">
          {certifications.map((c) => (
            <Card key={c.id}>
              <CardContent className="space-y-3 pt-4">
                <div className="flex justify-end gap-1">
                  <button onClick={() => updateCertification(c.id, { hidden: !c.hidden })} className="rounded p-1 hover:bg-muted">
                    {c.hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                  <button onClick={() => removeCertification(c.id)} className="rounded p-1 text-destructive hover:bg-destructive/10">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Name</Label>
                    <Input value={c.name} onChange={(e) => updateCertification(c.id, { name: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Issuer</Label>
                    <Input value={c.issuer} onChange={(e) => updateCertification(c.id, { issuer: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Date</Label>
                    <Input type="month" value={c.date} onChange={(e) => updateCertification(c.id, { date: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>URL</Label>
                    <Input value={c.url} onChange={(e) => updateCertification(c.id, { url: e.target.value })} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
