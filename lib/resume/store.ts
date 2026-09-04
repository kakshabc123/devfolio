'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuid } from 'uuid';
import type {
  AnalyzedRepo,
  Certification,
  Education,
  Experience,
  GithubProfile,
  Project,
  Resume,
  SkillCategory,
  TemplateId
} from '@/types/resume';
import { createEmptyResume } from './defaults';

interface ResumeState {
  resume: Resume;
  githubProfile: GithubProfile | null;
  analyzedRepos: AnalyzedRepo[];
  isImporting: boolean;
  importError: string | null;
  activeSection: string;

  setActiveSection: (section: string) => void;
  setGithubImportResult: (profile: GithubProfile, repos: AnalyzedRepo[], skills: SkillCategory[]) => void;
  setImporting: (v: boolean) => void;
  setImportError: (msg: string | null) => void;

  updatePersonal: (patch: Partial<Resume['personal']>) => void;
  updateSummary: (summary: string) => void;
  setTemplate: (t: TemplateId) => void;
  updateSettings: (patch: Partial<Resume['settings']>) => void;

  toggleProjectSelected: (id: string) => void;
  addProject: (p?: Partial<Project>) => void;
  updateProject: (id: string, patch: Partial<Project>) => void;
  removeProject: (id: string) => void;
  reorderProjects: (fromIndex: number, toIndex: number) => void;

  addExperience: (e?: Partial<Experience>) => void;
  updateExperience: (id: string, patch: Partial<Experience>) => void;
  removeExperience: (id: string) => void;
  reorderExperience: (fromIndex: number, toIndex: number) => void;

  addEducation: (e?: Partial<Education>) => void;
  updateEducation: (id: string, patch: Partial<Education>) => void;
  removeEducation: (id: string) => void;

  addCertification: (c?: Partial<Certification>) => void;
  updateCertification: (id: string, patch: Partial<Certification>) => void;
  removeCertification: (id: string) => void;

  updateSkillCategories: (categories: SkillCategory[]) => void;
  toggleSkillHidden: (categoryId: string, skillId: string) => void;
  removeSkill: (categoryId: string, skillId: string) => void;
  renameSkill: (categoryId: string, skillId: string, name: string) => void;
  addManualSkill: (categoryName: string, skillName: string) => void;

  setAchievements: (items: string[]) => void;
  setResponsibilities: (items: string[]) => void;

  resetResume: () => void;
  loadResume: (resume: Resume) => void;
}

function withTimestamp(resume: Resume): Resume {
  return { ...resume, updatedAt: new Date().toISOString() };
}

export const useResumeStore = create<ResumeState>()(
  persist(
    (set, get) => ({
      resume: createEmptyResume(),
      githubProfile: null,
      analyzedRepos: [],
      isImporting: false,
      importError: null,
      activeSection: 'personal',

      setActiveSection: (section) => set({ activeSection: section }),

      setGithubImportResult: (profile, repos, skills) =>
        set((state) => ({
          githubProfile: profile,
          analyzedRepos: repos,
          isImporting: false,
          importError: null,
          resume: withTimestamp({
            ...state.resume,
            personal: {
              ...state.resume.personal,
              name: state.resume.personal.name || profile.name || profile.login,
              githubUrl: profile.htmlUrl,
              githubUsername: profile.login,
              location: state.resume.personal.location || profile.location || '',
              avatarUrl: profile.avatarUrl,
              portfolioUrl: state.resume.personal.portfolioUrl || profile.blog || ''
            },
            summary: state.resume.summary || (profile.bio ?? ''),
            skills: skills
          })
        })),

      setImporting: (v) => set({ isImporting: v, importError: v ? null : get().importError }),
      setImportError: (msg) => set({ importError: msg, isImporting: false }),

      updatePersonal: (patch) =>
        set((state) => ({ resume: withTimestamp({ ...state.resume, personal: { ...state.resume.personal, ...patch } }) })),

      updateSummary: (summary) => set((state) => ({ resume: withTimestamp({ ...state.resume, summary }) })),

      setTemplate: (t) =>
        set((state) => ({ resume: withTimestamp({ ...state.resume, settings: { ...state.resume.settings, template: t } }) })),

      updateSettings: (patch) =>
        set((state) => ({ resume: withTimestamp({ ...state.resume, settings: { ...state.resume.settings, ...patch } }) })),

      toggleProjectSelected: (id) =>
        set((state) => ({
          resume: withTimestamp({
            ...state.resume,
            projects: state.resume.projects.map((p) => (p.id === id ? { ...p, selected: !p.selected } : p))
          })
        })),

      addProject: (p) =>
        set((state) => ({
          resume: withTimestamp({
            ...state.resume,
            projects: [
              ...state.resume.projects,
              {
                id: uuid(),
                name: '',
                description: '',
                technologies: [],
                url: '',
                githubUrl: '',
                highlights: [],
                category: '',
                stars: 0,
                forks: 0,
                updatedAt: new Date().toISOString(),
                fromGithub: false,
                selected: true,
                hidden: false,
                ...p
              }
            ]
          })
        })),

      updateProject: (id, patch) =>
        set((state) => ({
          resume: withTimestamp({
            ...state.resume,
            projects: state.resume.projects.map((p) => (p.id === id ? { ...p, ...patch } : p))
          })
        })),

      removeProject: (id) =>
        set((state) => ({ resume: withTimestamp({ ...state.resume, projects: state.resume.projects.filter((p) => p.id !== id) }) })),

      reorderProjects: (fromIndex, toIndex) =>
        set((state) => {
          const projects = [...state.resume.projects];
          const [moved] = projects.splice(fromIndex, 1);
          if (moved) projects.splice(toIndex, 0, moved);
          return { resume: withTimestamp({ ...state.resume, projects }) };
        }),

      addExperience: (e) =>
        set((state) => ({
          resume: withTimestamp({
            ...state.resume,
            experience: [
              ...state.resume.experience,
              {
                id: uuid(),
                company: '',
                position: '',
                location: '',
                startDate: '',
                endDate: '',
                current: false,
                description: '',
                achievements: [],
                technologies: [],
                hidden: false,
                ...e
              }
            ]
          })
        })),

      updateExperience: (id, patch) =>
        set((state) => ({
          resume: withTimestamp({
            ...state.resume,
            experience: state.resume.experience.map((x) => (x.id === id ? { ...x, ...patch } : x))
          })
        })),

      removeExperience: (id) =>
        set((state) => ({
          resume: withTimestamp({ ...state.resume, experience: state.resume.experience.filter((x) => x.id !== id) })
        })),

      reorderExperience: (fromIndex, toIndex) =>
        set((state) => {
          const experience = [...state.resume.experience];
          const [moved] = experience.splice(fromIndex, 1);
          if (moved) experience.splice(toIndex, 0, moved);
          return { resume: withTimestamp({ ...state.resume, experience }) };
        }),

      addEducation: (e) =>
        set((state) => ({
          resume: withTimestamp({
            ...state.resume,
            education: [
              ...state.resume.education,
              {
                id: uuid(),
                institution: '',
                degree: '',
                field: '',
                startDate: '',
                endDate: '',
                gpa: '',
                coursework: [],
                hidden: false,
                ...e
              }
            ]
          })
        })),

      updateEducation: (id, patch) =>
        set((state) => ({
          resume: withTimestamp({
            ...state.resume,
            education: state.resume.education.map((x) => (x.id === id ? { ...x, ...patch } : x))
          })
        })),

      removeEducation: (id) =>
        set((state) => ({ resume: withTimestamp({ ...state.resume, education: state.resume.education.filter((x) => x.id !== id) }) })),

      addCertification: (c) =>
        set((state) => ({
          resume: withTimestamp({
            ...state.resume,
            certifications: [
              ...state.resume.certifications,
              { id: uuid(), name: '', issuer: '', date: '', url: '', hidden: false, ...c }
            ]
          })
        })),

      updateCertification: (id, patch) =>
        set((state) => ({
          resume: withTimestamp({
            ...state.resume,
            certifications: state.resume.certifications.map((x) => (x.id === id ? { ...x, ...patch } : x))
          })
        })),

      removeCertification: (id) =>
        set((state) => ({
          resume: withTimestamp({ ...state.resume, certifications: state.resume.certifications.filter((x) => x.id !== id) })
        })),

      updateSkillCategories: (categories) => set((state) => ({ resume: withTimestamp({ ...state.resume, skills: categories }) })),

      toggleSkillHidden: (categoryId, skillId) =>
        set((state) => ({
          resume: withTimestamp({
            ...state.resume,
            skills: state.resume.skills.map((c) =>
              c.id === categoryId
                ? { ...c, skills: c.skills.map((s) => (s.id === skillId ? { ...s, hidden: !s.hidden } : s)) }
                : c
            )
          })
        })),

      removeSkill: (categoryId, skillId) =>
        set((state) => ({
          resume: withTimestamp({
            ...state.resume,
            skills: state.resume.skills
              .map((c) => (c.id === categoryId ? { ...c, skills: c.skills.filter((s) => s.id !== skillId) } : c))
              .filter((c) => c.skills.length > 0)
          })
        })),

      renameSkill: (categoryId, skillId, name) =>
        set((state) => ({
          resume: withTimestamp({
            ...state.resume,
            skills: state.resume.skills.map((c) =>
              c.id === categoryId ? { ...c, skills: c.skills.map((s) => (s.id === skillId ? { ...s, name } : s)) } : c
            )
          })
        })),

      addManualSkill: (categoryName, skillName) =>
        set((state) => {
          const existingCategory = state.resume.skills.find((c) => c.name === categoryName);
          const newSkill = {
            id: uuid(),
            name: skillName,
            category: categoryName,
            repoCount: 0,
            confidence: 'high' as const,
            source: 'manual' as const,
            hidden: false
          };
          let skills: SkillCategory[];
          if (existingCategory) {
            skills = state.resume.skills.map((c) =>
              c.id === existingCategory.id ? { ...c, skills: [...c.skills, newSkill] } : c
            );
          } else {
            skills = [...state.resume.skills, { id: uuid(), name: categoryName, skills: [newSkill] }];
          }
          return { resume: withTimestamp({ ...state.resume, skills }) };
        }),

      setAchievements: (items) => set((state) => ({ resume: withTimestamp({ ...state.resume, achievements: items }) })),
      setResponsibilities: (items) => set((state) => ({ resume: withTimestamp({ ...state.resume, responsibilities: items }) })),

      resetResume: () => set({ resume: createEmptyResume(), githubProfile: null, analyzedRepos: [] }),
      loadResume: (resume) => set({ resume })
    }),
    {
      name: 'devfolio-resume-storage',
      partialize: (state) => ({ resume: state.resume, githubProfile: state.githubProfile, analyzedRepos: state.analyzedRepos })
    }
  )
);
