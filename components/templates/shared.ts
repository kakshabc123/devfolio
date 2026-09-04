import type { Resume } from '@/types/resume';

export function visibleSkillCategories(resume: Resume) {
  return resume.skills.map((c) => ({ ...c, skills: c.skills.filter((s) => !s.hidden) })).filter((c) => c.skills.length > 0);
}
export function visibleProjects(resume: Resume) {
  return resume.projects.filter((p) => p.selected && !p.hidden);
}
export function visibleExperience(resume: Resume) {
  return resume.experience.filter((e) => !e.hidden);
}
export function visibleEducation(resume: Resume) {
  return resume.education.filter((e) => !e.hidden);
}
export function visibleCertifications(resume: Resume) {
  return resume.certifications.filter((c) => !c.hidden);
}
export function formatDateRange(start: string, end: string, current: boolean) {
  if (!start && !end) return '';
  return `${start} — ${current ? 'Present' : end || 'Present'}`;
}
