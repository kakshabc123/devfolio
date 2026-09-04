'use client';

import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useResumeStore } from '@/lib/resume/store';

export function AchievementsForm() {
  const achievements = useResumeStore((s) => s.resume.achievements);
  const responsibilities = useResumeStore((s) => s.resume.responsibilities);
  const setAchievements = useResumeStore((s) => s.setAchievements);
  const setResponsibilities = useResumeStore((s) => s.setResponsibilities);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Achievements & Awards</h2>
        <div className="mt-3 space-y-1.5">
          <Label>One per line</Label>
          <Textarea
            rows={5}
            placeholder="e.g. Winner, XYZ Hackathon 2024"
            value={achievements.join('\n')}
            onChange={(e) => setAchievements(e.target.value.split('\n'))}
          />
        </div>
      </div>
      <div>
        <h2 className="text-lg font-semibold">Positions of Responsibility</h2>
        <div className="mt-3 space-y-1.5">
          <Label>One per line</Label>
          <Textarea
            rows={5}
            placeholder="e.g. Lead Organizer, Campus Dev Club"
            value={responsibilities.join('\n')}
            onChange={(e) => setResponsibilities(e.target.value.split('\n'))}
          />
        </div>
      </div>
    </div>
  );
}
