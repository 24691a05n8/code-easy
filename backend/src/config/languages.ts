export const SUPPORTED_LANGUAGES = [
  'C',
  'C++',
  'Java',
  'Python',
  'JavaScript',
  'C#',
  'PHP',
  'Go',
  'Kotlin',
  'Ruby',
  'Swift',
  'TypeScript',
  'Rust',
  'SQL',
] as const;

export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const LANGUAGE_EXTENSIONS: Record<SupportedLanguage, string> = {
  C: '.c',
  'C++': '.cpp',
  Java: '.java',
  Python: '.py',
  JavaScript: '.js',
  'C#': '.cs',
  PHP: '.php',
  Go: '.go',
  Kotlin: '.kt',
  Ruby: '.rb',
  Swift: '.swift',
  TypeScript: '.ts',
  Rust: '.rs',
  SQL: '.sql',
};

export const PROGRAM_CATEGORIES = [
  'Basics',
  'Math',
  'Numbers',
  'Strings',
  'Arrays',
  'Searching',
  'Sorting',
  'Patterns',
  'Data Structures',
  'Logic',
  'Database',
  'Web / API',
  'Other',
] as const;

export type ProgramCategory = (typeof PROGRAM_CATEGORIES)[number];

export function normalizeLanguage(input: string): SupportedLanguage | null {
  const cleaned = input.trim().toLowerCase();
  const aliases: Record<string, SupportedLanguage> = {
    c: 'C',
    'c++': 'C++',
    cpp: 'C++',
    java: 'Java',
    python: 'Python',
    py: 'Python',
    javascript: 'JavaScript',
    js: 'JavaScript',
    'c#': 'C#',
    csharp: 'C#',
    cs: 'C#',
    php: 'PHP',
    go: 'Go',
    golang: 'Go',
    kotlin: 'Kotlin',
    kt: 'Kotlin',
    ruby: 'Ruby',
    rb: 'Ruby',
    swift: 'Swift',
    typescript: 'TypeScript',
    ts: 'TypeScript',
    rust: 'Rust',
    rs: 'Rust',
    sql: 'SQL',
  };
  return aliases[cleaned] ?? null;
}

export function slugifyFilename(title: string, language: SupportedLanguage): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);
  const ext = LANGUAGE_EXTENSIONS[language];
  return `${base || 'codeeasy_program'}${ext}`;
}
