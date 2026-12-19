export type SkyMood = "day" | "sunset" | "night";

export interface ProfileData {
  name: string;
  titleTag: string;
  tagline: string;
  degreeBadge: string;
  institution: string;
  location: string;
  email: string;
  availability: string | null; // null until confirmed by user
  linkedinUrl: string | null;
  githubUrl: string | null;
  xUrl: string | null;
  resumeUrl: string | null;
  summary: string;
}

export interface ProjectItem {
  id: string;
  num: string;
  year: string;
  title: string;
  domain: string;
  role?: string;
  client?: string;
  services?: string;
  shortDescription: string;
  problem: string;
  solution: string;
  technologies: string[];
  liveDemoUrl: string | null;
  githubUrl: string | null;
  privateNote?: string;
  resumeHighlights?: string[];
  previewImage: string;
  isConceptPlaceholder: boolean; // true until user supplies 1920x1080 real app screenshot
  status: "Live" | "TODO";
}

export interface ServiceRow {
  num: string;
  id: string;
  title: string;
  summary: string;
  iconName: "brain" | "stethoscope" | "chart" | "code";
}

export interface TechStackItem {
  id: string;
  label: string;
  category: string;
}

export interface SkillGroup {
  id: string;
  category: string;
  items: string[];
}

export interface CertificationItem {
  id: string;
  name: string;
  date: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  location: string;
  period: string;
  bullets: string[];
}

export interface ResearchItem {
  id: string;
  title: string;
  role: string;
  institution: string;
  period: string;
  details: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
}

export interface LeadershipItem {
  id: string;
  title: string;
  organization: string;
  date: string;
  detail: string;
}

export interface ProcessStep {
  num: string;
  id: string;
  title: string;
  shortSummary: string;
  body: string;
  visualBase: string;
  alt: string;
}
