'use client';

import { useRef, useState } from 'react';
import { Github, Download, Printer, Save, RotateCcw, FileJson, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useResumeStore } from '@/lib/resume/store';

export function Header({ onOpenImport }: { onOpenImport: () => void }) {
  const resume = useResumeStore((s) => s.resume);
  const resetResume = useResumeStore((s) => s.resetResume);
  const loadResume = useResumeStore((s) => s.loadResume);
  const [isExporting, setIsExporting] = useState(false);
  const [saveFlash, setSaveFlash] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleDownloadPdf() {
    setIsExporting(true);
    try {
      const res = await fetch('/api/export/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(resume)
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'PDF export failed.' }));
        alert(err.error || 'PDF export failed.');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(resume.personal.name || 'resume').replace(/\s+/g, '_').toLowerCase()}_resume.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      alert('Could not reach the server to generate the PDF.');
    } finally {
      setIsExporting(false);
    }
  }

  function handlePrint() {
    window.print();
  }

  function handleSaveDraft() {
    // The store already persists on every change via zustand/persist,
    // this button exists to give users explicit, reassuring feedback.
    setSaveFlash(true);
    setTimeout(() => setSaveFlash(false), 1500);
  }

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(resume, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'devfolio-resume.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  async function handleImportJsonFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      const res = await fetch('/api/resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(json)
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'That file could not be imported.');
        return;
      }
      loadResume(data.resume);
    } catch {
      alert('That file is not valid JSON.');
    } finally {
      e.target.value = '';
    }
  }

  function handleReset() {
    if (confirm('Reset your resume? This clears all data in this browser.')) {
      resetResume();
    }
  }

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-card px-4 print:hidden">
      <div className="flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground">
          D
        </div>
        <span className="text-base font-semibold">DevFolio</span>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={onOpenImport}>
          <Github className="h-4 w-4" />
          Import GitHub
        </Button>
        <Button variant="ghost" size="sm" onClick={handleSaveDraft} title="Save draft">
          <Save className="h-4 w-4" />
          {saveFlash ? 'Saved' : 'Save Draft'}
        </Button>
        <Button variant="ghost" size="sm" onClick={handleExportJson} title="Export resume as JSON">
          <FileJson className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="sm" onClick={() => fileInputRef.current?.click()} title="Import resume JSON">
          <Upload className="h-4 w-4" />
        </Button>
        <input ref={fileInputRef} type="file" accept="application/json" className="hidden" onChange={handleImportJsonFile} />
        <Button variant="ghost" size="sm" onClick={handleReset} title="Reset resume">
          <RotateCcw className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="sm" onClick={handlePrint}>
          <Printer className="h-4 w-4" />
          Print
        </Button>
        <Button size="sm" onClick={handleDownloadPdf} disabled={isExporting}>
          <Download className="h-4 w-4" />
          {isExporting ? 'Generating…' : 'Export PDF'}
        </Button>
      </div>
    </header>
  );
}
