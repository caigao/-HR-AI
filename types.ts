export enum AnalysisMode {
  SINGLE = 'SINGLE',
  MULTI = 'MULTI',
}

export interface CandidateInfo {
  name: string;
  age: number;
  gender: string;
  education: string;
  school: string;
  major: string;
  yearsOfExperience: number;
  email?: string;
  phone?: string;
}

export interface SkillMetrics {
  technical: number; // 0-100
  communication: number; // 0-100
  experience: number; // 0-100
  educationMatch: number; // 0-100
  potential: number; // 0-100
}

export interface InterviewQuestion {
  question: string;
  answer: string;
}

export interface AnalysisResult {
  id: string;
  candidateInfo: CandidateInfo;
  overallScore: number;
  summary: string;
  pros: string[];
  cons: string[];
  skills: SkillMetrics;
  missingKeywords: string[];
  interviewQuestions: InterviewQuestion[];
  backgroundCheck?: {
    schoolRanking?: string;
    majorReputation?: string;
    notes?: string;
    sources?: { uri: string; title: string }[];
  };
}

export interface ResumeData {
  id: string;
  fileName: string;
  content: string;
}

export interface JdData {
  title: string;
  content: string;
}