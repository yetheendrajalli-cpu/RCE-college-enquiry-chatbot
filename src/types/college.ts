export type VerificationStatus = 'verified' | 'sample';

export type SupportedLanguage = 'en' | 'te';

export const COLLEGE_CATEGORIES = [
  'Overview',
  'Admissions',
  'Courses',
  'Departments',
  'Fees',
  'Faculty',
  'Placements',
  'Examinations',
  'Scholarships',
  'Library',
  'Laboratories',
  'Transportation',
  'Hostel',
  'Contact',
] as const;

export type CollegeCategory = (typeof COLLEGE_CATEGORIES)[number];

export interface CollegeInfoRecord {
  id: number;
  category: CollegeCategory;
  title: string;
  titleTe: string;
  content: string;
  contentTe: string;
  verificationStatus: VerificationStatus;
  sourceNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface FaqRecord {
  id: number;
  category: CollegeCategory;
  question: string;
  questionTe: string;
  answer: string;
  answerTe: string;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  matchedCategories?: string[];
  responseMode?: 'gemini' | 'fallback';
  containsSampleData?: boolean;
  error?: string;
  failedQuery?: string;
}

export interface EnquiryLogRecord {
  id: number;
  sessionId: string;
  question: string;
  language: SupportedLanguage;
  matchedCategories: string[];
  responseMode: 'gemini' | 'fallback';
  createdAt: string;
}

export interface AdminStats {
  totalInfoEntries: number;
  verifiedEntries: number;
  sampleEntries: number;
  totalFaqs: number;
  totalEnquiries: number;
  geminiEnquiries: number;
  fallbackEnquiries: number;
  enquiriesByLanguage: {
    en: number;
    te: number;
  };
  topCategories: Array<{
    category: string;
    count: number;
  }>;
  recentEnquiries: EnquiryLogRecord[];
}

export interface AdminAuthStatus {
  setupRequired: boolean;
  envPasscodeConfigured: boolean;
  authenticated: boolean;
  username?: string;
}
