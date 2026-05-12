// ─── Parsed Resume Types ───────────────────────────────────────────────────

export interface ParsedResumeExperience {
  title: string | null;
  company: string | null;
  location: string | null;
  startDate: string | null;
  endDate: string | null;
  isCurrent: boolean | null;
  bullets: string[];
}

export interface ParsedResumeEducation {
  degree: string | null;
  field: string | null;
  institution: string | null;
  location: string | null;
  startDate: string | null;
  endDate: string | null;
  gpa: string | null;
}

export interface ParsedResumeProject {
  name: string | null;
  description: string | null;
  bullets?: string[];
  technologies: string[];
  link: string | null;
}

export interface ParsedResume {
  fullName: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  linkedIn: string | null;
  gitHub: string | null;
  website: string | null;
  summary: string | null;
  technicalSkills: string[];
  softSkills: string[];
  experience: ParsedResumeExperience[];
  education: ParsedResumeEducation[];
  projects: ParsedResumeProject[];
  certifications: string[];
  languages: string[];
  awards: string[];
}

// ─── Resume History ────────────────────────────────────────────────────────

export interface ResumeHistoryItem {
  id: string;
  fileName: string;
  analyzedAt: string;
  fullName?: string;
}

// ─── Job Fit Types ─────────────────────────────────────────────────────────

export interface JobFitHistoryItem {
  id: string;
  jobTitle?: string;
  companyName?: string;
  overallScore: number;
  matchStatus?: string;
  jobUrl: string;
  analyzedAt: string;
}

export interface JobFitBreakdown {
  skills: number;
  experience: number;
  domain: number;
  credentials: number;
  readiness: number;
  skillsNote?: string;
  experienceNote?: string;
  domainNote?: string;
  credentialsNote?: string;
  matchedSkills: {
    skill: string;
    evidence: string;
    level: string;
  }[];
  missingSkills: {
    skill: string;
    importance: string;
    fixable: string;
  }[];
}

export interface JobFitActionItem {
  title: string;
  description: string;
  targetGap?: string;
  expectedImpact: string;
  priority: string;
  status: string;
}

export interface JobFitAnalysisData {
  overallScore: number;
  matchStatus: string;
  detailedSummary: string;
  highlights: string[];
  opportunities: string[];
  recommendations: string[];
  breakdown: JobFitBreakdown;
  actionPlan: JobFitActionItem[];
  interviewFocus: string[];
  suggestedLearning: string[];
  redFlags?: string[];
  jobTitle?: string;
  companyName?: string;
}

export interface JobFitResult extends JobFitAnalysisData {
  id?: string;
  jobDescriptionText?: string | null;
  jobUrl?: string;
}
