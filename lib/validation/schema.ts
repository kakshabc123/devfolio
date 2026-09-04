import { z } from 'zod';

export const githubUsernameSchema = z
  .string()
  .trim()
  .min(1, 'Enter a GitHub username or profile URL.')
  .transform((val) => {
    // Accept a raw username or a full profile URL.
    const match = val.match(/github\.com\/([A-Za-z0-9-]+)/i);
    return match ? match[1] : val;
  })
  .refine((val) => /^[A-Za-z0-9-]{1,39}$/.test(val), {
    message: 'That does not look like a valid GitHub username.'
  });

const personalInfoSchema = z.object({
  name: z.string(),
  title: z.string(),
  email: z.string(),
  phone: z.string(),
  location: z.string(),
  portfolioUrl: z.string(),
  githubUrl: z.string(),
  githubUsername: z.string(),
  linkedinUrl: z.string(),
  avatarUrl: z.string()
});

const skillSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.string(),
  repoCount: z.number(),
  confidence: z.enum(['high', 'medium', 'low']),
  source: z.enum(['github', 'manual']),
  hidden: z.boolean()
});

const skillCategorySchema = z.object({
  id: z.string(),
  name: z.string(),
  skills: z.array(skillSchema)
});

const experienceSchema = z.object({
  id: z.string(),
  company: z.string(),
  position: z.string(),
  location: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  current: z.boolean(),
  description: z.string(),
  achievements: z.array(z.string()),
  technologies: z.array(z.string()),
  hidden: z.boolean()
});

const projectSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  technologies: z.array(z.string()),
  url: z.string(),
  githubUrl: z.string(),
  highlights: z.array(z.string()),
  category: z.string(),
  stars: z.number(),
  forks: z.number(),
  updatedAt: z.string(),
  fromGithub: z.boolean(),
  selected: z.boolean(),
  hidden: z.boolean()
});

const educationSchema = z.object({
  id: z.string(),
  institution: z.string(),
  degree: z.string(),
  field: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  gpa: z.string(),
  coursework: z.array(z.string()),
  hidden: z.boolean()
});

const certificationSchema = z.object({
  id: z.string(),
  name: z.string(),
  issuer: z.string(),
  date: z.string(),
  url: z.string(),
  hidden: z.boolean()
});

const settingsSchema = z.object({
  template: z.enum(['classic', 'modern', 'minimal']),
  pageSize: z.enum(['A4', 'Letter']),
  accentColor: z.string(),
  sectionOrder: z.array(z.string())
});

export const resumeSchema = z.object({
  id: z.string(),
  personal: personalInfoSchema,
  summary: z.string(),
  skills: z.array(skillCategorySchema),
  experience: z.array(experienceSchema),
  projects: z.array(projectSchema),
  education: z.array(educationSchema),
  certifications: z.array(certificationSchema),
  achievements: z.array(z.string()),
  responsibilities: z.array(z.string()),
  publications: z.array(z.string()),
  openSourceContributions: z.array(z.string()),
  settings: settingsSchema,
  updatedAt: z.string()
});

export type ResumeInput = z.infer<typeof resumeSchema>;
