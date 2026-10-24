export type ProjectStatus = "completed" | "in-progress" | "planned";

export type ProjectCategory = "web" | "ai" | "systems" | "experiments";

/** Key of a built-in cover illustration in components/visuals/ProjectCover.tsx. */
export type VisualKey =
  | "chat-app"
  | "multiscale"
  | "gan"
  | "classifier"
  | "pipeline"
  | "model-compare"
  | "matching"
  | "shared-memory"
  | "quiz"
  | "website"
  | "status"
  | "transformer"
  | "generic";

export interface ProjectImage {
  /** Path under /public, for example "/images/skillswap.png". */
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface Project {
  slug: string;
  title: string;
  summary: string;
  status: ProjectStatus;
  featured: boolean;
  category: ProjectCategory;
  /** Where the project came from, for example a course. Optional. */
  context?: string;
  problem?: string;
  motivation?: string;
  audience?: string;
  solution?: string;
  features: string[];
  technologies: string[];
  contribution?: string;
  challenges?: string[];
  decisions?: string[];
  learned?: string[];
  /** Only list results you can back with evidence. */
  results?: string[];
  repoUrl?: string;
  demoUrl?: string;
  /** Real screenshot. When absent, a labelled illustration is drawn instead. */
  image?: ProjectImage;
  visual: VisualKey;
}

export type SkillStatus = "project" | "coursework" | "learning";

export interface SkillItem {
  name: string;
  status: SkillStatus;
  /** How the technology has actually been used. */
  note?: string;
}

export interface SkillGroup {
  title: string;
  items: SkillItem[];
}

export interface ExperienceEntry {
  organization: string;
  role: string;
  dates: string;
  description?: string;
  responsibilities?: string[];
  technologies?: string[];
  accomplishments?: string[];
  url?: string;
}

export interface EducationEntry {
  institution: string;
  degree: string;
  field: string;
  dates: string;
  coursework: string[];
}

export interface Principle {
  title: string;
  body: string;
}

export interface Profile {
  name: string;
  shortName: string;
  title: string;
  headline: string;
  intro: string;
  about: string[];
  principles: Principle[];
  location?: string;
  avatar?: ProjectImage;
  education: EducationEntry[];
  certifications: string[];
  achievements: string[];
  learningInterests: string[];
  now: { label: string; value: string }[];
  availability: { open: boolean; text: string };
  links: {
    email?: string;
    github?: string;
    linkedin?: string;
    /** Path under /public, for example "/documents/resume.pdf". Add the file first. */
    resume?: string;
  };
  contact: {
    invitation: string;
    preferences: string;
    /** Optional form service URL (for example a Formspree endpoint). */
    formEndpoint?: string;
  };
  /** Production URL, without a trailing slash. Also read from NEXT_PUBLIC_SITE_URL. */
  siteUrl?: string;
}
