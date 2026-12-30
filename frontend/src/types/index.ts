export type SupportedLanguage =
  | 'C'
  | 'C++'
  | 'Java'
  | 'Python'
  | 'JavaScript'
  | 'C#'
  | 'PHP'
  | 'Go'
  | 'Kotlin'
  | 'Ruby'
  | 'Swift'
  | 'TypeScript'
  | 'Rust'
  | 'SQL';

export type UserRole = 'user' | 'admin';
export type AccountStatus = 'active' | 'disabled';

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  status: AccountStatus;
  totalGenerations: number;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface GeneratedCode {
  id: string | null;
  prompt: string;
  title: string;
  language: SupportedLanguage;
  fileExtension: string;
  filename: string;
  category: string;
  code: string;
  explanation: string;
  sampleInput: string;
  sampleOutput: string;
  savedToHistory: boolean;
  createdAt: string;
}

export type GenerateApiResponse =
  | {
      status: 'generated';
      generation: GeneratedCode;
    }
  | {
      status: 'clarification';
      language: SupportedLanguage;
      clarificationQuestion: string;
    };

export interface HistoryItem {
  id: string;
  userId: string | null;
  prompt: string;
  language: SupportedLanguage;
  title: string;
  category: string;
  code: string;
  explanation: string;
  sampleInput: string;
  sampleOutput: string;
  provider: string;
  createdAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminStatsResponse {
  overview: {
    totalUsers: number;
    activeUsers: number;
    newRegistrations: number;
    disabledUsers: number;
    totalGenerations: number;
  };
  popularLanguages: Array<{ language: string; count: number }>;
  popularCategories: Array<{ category: string; count: number }>;
  dailyTrends: Array<{
    date: string;
    label: string;
    registrations: number;
    generations: number;
  }>;
}

export interface AdminUserDetailsResponse {
  user: User;
  languageBreakdown: Array<{ language: string; count: number }>;
  recentActivity: Array<{
    id: string;
    title: string;
    language: string;
    category: string;
    createdAt: string;
  }>;
}
