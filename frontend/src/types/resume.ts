export type ResumeTemplate = 'classic-ats' | 'modern-tech' | 'compact';

export interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  location: string;
}

export interface EducationEntry {
  institution: string;
  degree: string;
  duration: string;
  score: string;
}

export interface ExperienceEntry {
  company: string;
  role: string;
  duration: string;
  location: string;
  highlights: string[];
}

export interface ProjectEntry {
  name: string;
  techStack: string;
  link: string;
  highlights: string[];
}

export interface SocialLinks {
  linkedin: string;
  github: string;
  portfolio: string;
}

export interface GenerateResumePayload {
  personalInfo: PersonalInfo;
  targetRole: string;
  careerPrompt: string;
  education: EducationEntry[];
  skills: string[];
  experience: ExperienceEntry[];
  projects: ProjectEntry[];
  certifications: string[];
  links: SocialLinks;
  template: ResumeTemplate;
}

export interface GeneratedResumeResult extends GenerateResumePayload {
  polishedSummary: string;
  modelUsed: string;
  atsCompletenessScore: number;
  markdown: string;
  generatedAt: string;
}
