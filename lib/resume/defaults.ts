import { v4 as uuid } from 'uuid';
import type { Resume } from '@/types/resume';

export function createEmptyResume(): Resume {
  return {
    id: uuid(),
    personal: {
      name: '',
      title: '',
      email: '',
      phone: '',
      location: '',
      portfolioUrl: '',
      githubUrl: '',
      githubUsername: '',
      linkedinUrl: '',
      avatarUrl: ''
    },
    summary: '',
    skills: [],
    experience: [],
    projects: [],
    education: [],
    certifications: [],
    achievements: [],
    responsibilities: [],
    publications: [],
    openSourceContributions: [],
    settings: {
      template: 'modern',
      pageSize: 'A4',
      accentColor: '#2563eb',
      sectionOrder: [
        'summary',
        'skills',
        'experience',
        'projects',
        'education',
        'certifications',
        'achievements'
      ]
    },
    updatedAt: new Date().toISOString()
  };
}

export function emptyExperience() {
  return {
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
    hidden: false
  };
}

export function emptyProject() {
  return {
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
    hidden: false
  };
}

export function emptyEducation() {
  return {
    id: uuid(),
    institution: '',
    degree: '',
    field: '',
    startDate: '',
    endDate: '',
    gpa: '',
    coursework: [],
    hidden: false
  };
}

export function emptyCertification() {
  return {
    id: uuid(),
    name: '',
    issuer: '',
    date: '',
    url: '',
    hidden: false
  };
}
