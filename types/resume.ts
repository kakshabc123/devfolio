// Core resume data model for DevFolio.
// This schema is the single source of truth shared by the editor,
// live preview, PDF templates, and JSON import/export.

export interface PersonalInfo {
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  portfolioUrl: string;
  githubUrl: string;
  githubUsername: string;
  linkedinUrl: string;
  avatarUrl: string;
}

export type SkillConfidence = 'high' | 'medium' | 'low';

export interface Skill {
  id: string;
  name: string;
  category: string;
  repoCount: number;
  confidence: SkillConfidence;
  source: 'github' | 'manual';
  hidden: boolean;
}

export interface SkillCategory {
  id: string;
  name: string;
  skills: Skill[];
}

export interface Experience {
  id: string;
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
  achievements: string[];
  technologies: string[];
  hidden: boolean;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  url: string;
  githubUrl: string;
  highlights: string[];
  category: string;
  stars: number;
  forks: number;
  updatedAt: string;
  fromGithub: boolean;
  selected: boolean;
  hidden: boolean;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
  gpa: string;
  coursework: string[];
  hidden: boolean;
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  date: string;
  url: string;
  hidden: boolean;
}

export type TemplateId = 'classic' | 'modern' | 'minimal';
export type PageSize = 'A4' | 'Letter';

export interface ResumeSettings {
  template: TemplateId;
  pageSize: PageSize;
  accentColor: string;
  sectionOrder: string[];
}

export interface Resume {
  id: string;
  personal: PersonalInfo;
  summary: string;
  skills: SkillCategory[];
  experience: Experience[];
  projects: Project[];
  education: Education[];
  certifications: Certification[];
  achievements: string[];
  responsibilities: string[];
  publications: string[];
  openSourceContributions: string[];
  settings: ResumeSettings;
  updatedAt: string;
}

export interface GithubProfile {
  login: string;
  name: string | null;
  bio: string | null;
  avatarUrl: string;
  htmlUrl: string;
  blog: string | null;
  location: string | null;
  publicRepos: number;
  followers: number;
}

export interface GithubRepo {
  id: number;
  name: string;
  fullName: string;
  description: string | null;
  htmlUrl: string;
  homepage: string | null;
  language: string | null;
  languages: Record<string, number>;
  topics: string[];
  stargazersCount: number;
  forksCount: number;
  updatedAt: string;
  fork: boolean;
  archived: boolean;
  readme: string | null;
  packageFiles: PackageFileFinding[];
}

export interface PackageFileFinding {
  path: string;
  dependencies: string[];
}

export interface DetectedTechnology {
  name: string;
  category: string;
  repos: string[];
  evidenceCount: number;
  confidence: SkillConfidence;
}

export interface AnalyzedRepo {
  repo: GithubRepo;
  technologies: DetectedTechnology[];
  category: string;
  suggestedProject: Project;
}

export interface AnalyzerIssue {
  id: string;
  severity: 'error' | 'warning' | 'info';
  section: string;
  message: string;
  suggestion: string;
}

export interface AnalyzerResult {
  score: number;
  issues: AnalyzerIssue[];
  wordFrequency: { word: string; count: number }[];
  weakVerbCount: number;
  actionVerbCount: number;
}
