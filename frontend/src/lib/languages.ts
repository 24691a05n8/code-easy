import type { Extension } from '@codemirror/state';
import { StreamLanguage } from '@codemirror/language';
import { cpp } from '@codemirror/lang-cpp';
import { java } from '@codemirror/lang-java';
import { python } from '@codemirror/lang-python';
import { javascript } from '@codemirror/lang-javascript';
import { php } from '@codemirror/lang-php';
import { go } from '@codemirror/lang-go';
import { rust } from '@codemirror/lang-rust';
import { sql } from '@codemirror/lang-sql';
import { csharp, kotlin } from '@codemirror/legacy-modes/mode/clike';
import { ruby } from '@codemirror/legacy-modes/mode/ruby';
import { swift } from '@codemirror/legacy-modes/mode/swift';
import type { SupportedLanguage } from '../types';

export interface LanguageInfo {
  name: SupportedLanguage;
  extension: string;
  badge: string;
  color: string;
  paradigm: string;
  bestFor: string;
}

export const LANGUAGES: LanguageInfo[] = [
  {
    name: 'Python',
    extension: '.py',
    badge: 'PY',
    color: '#3776AB',
    paradigm: 'Multi-paradigm',
    bestFor: 'Beginners, scripting, automation, data science & AI',
  },
  {
    name: 'JavaScript',
    extension: '.js',
    badge: 'JS',
    color: '#F7DF1E',
    paradigm: 'Event-driven / Functional',
    bestFor: 'Web interactivity, Node.js servers & full-stack apps',
  },
  {
    name: 'TypeScript',
    extension: '.ts',
    badge: 'TS',
    color: '#3178C6',
    paradigm: 'Typed Superset of JS',
    bestFor: 'Scalable web applications & maintainable backends',
  },
  {
    name: 'Java',
    extension: '.java',
    badge: 'JV',
    color: '#EA2D2E',
    paradigm: 'Object-Oriented',
    bestFor: 'Enterprise systems, Android & computer science courses',
  },
  {
    name: 'C',
    extension: '.c',
    badge: 'C',
    color: '#64748B',
    paradigm: 'Procedural',
    bestFor: 'Embedded systems, OS fundamentals & algorithms',
  },
  {
    name: 'C++',
    extension: '.cpp',
    badge: 'C++',
    color: '#00599C',
    paradigm: 'Systems / OOP',
    bestFor: 'Competitive programming, game engines & performance',
  },
  {
    name: 'C#',
    extension: '.cs',
    badge: 'C#',
    color: '#8B5CF6',
    paradigm: 'Object-Oriented',
    bestFor: '.NET APIs, desktop apps & Unity game development',
  },
  {
    name: 'Go',
    extension: '.go',
    badge: 'GO',
    color: '#00ADD8',
    paradigm: 'Concurrent / Procedural',
    bestFor: 'Cloud microservices, CLI tools & high-throughput APIs',
  },
  {
    name: 'Rust',
    extension: '.rs',
    badge: 'RS',
    color: '#F97316',
    paradigm: 'Systems / Safe Memory',
    bestFor: 'High-speed, memory-safe systems & WebAssembly',
  },
  {
    name: 'Kotlin',
    extension: '.kt',
    badge: 'KT',
    color: '#7F52FF',
    paradigm: 'OOP / Functional',
    bestFor: 'Modern Android development & concise JVM services',
  },
  {
    name: 'Swift',
    extension: '.swift',
    badge: 'SW',
    color: '#FA7343',
    paradigm: 'Protocol-Oriented',
    bestFor: 'iOS, macOS, watchOS & Apple ecosystem apps',
  },
  {
    name: 'PHP',
    extension: '.php',
    badge: 'PHP',
    color: '#777BB4',
    paradigm: 'Server-side Scripting',
    bestFor: 'Web backends, APIs & dynamic websites',
  },
  {
    name: 'Ruby',
    extension: '.rb',
    badge: 'RB',
    color: '#CC342D',
    paradigm: 'Object-Oriented',
    bestFor: 'Readable scripting & rapid web apps with Rails',
  },
  {
    name: 'SQL',
    extension: '.sql',
    badge: 'SQL',
    color: '#22C55E',
    paradigm: 'Declarative Query',
    bestFor: 'Relational databases, reporting & analytics queries',
  },
];

export const LANGUAGE_MAP: Record<SupportedLanguage, LanguageInfo> = Object.fromEntries(
  LANGUAGES.map((l) => [l.name, l])
) as Record<SupportedLanguage, LanguageInfo>;

export function getExtensionForLanguage(language: SupportedLanguage): string {
  return LANGUAGE_MAP[language]?.extension ?? '.txt';
}

export function slugifyFilename(title: string, language: SupportedLanguage): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);
  return `${base || 'codeeasy_program'}${getExtensionForLanguage(language)}`;
}

export function getCodeMirrorExtension(language: SupportedLanguage): Extension[] {
  switch (language) {
    case 'C':
    case 'C++':
      return [cpp()];
    case 'Java':
      return [java()];
    case 'Python':
      return [python()];
    case 'JavaScript':
      return [javascript({ jsx: true })];
    case 'TypeScript':
      return [javascript({ typescript: true, jsx: true })];
    case 'PHP':
      return [php()];
    case 'Go':
      return [go()];
    case 'Rust':
      return [rust()];
    case 'SQL':
      return [sql()];
    case 'C#':
      return [StreamLanguage.define(csharp)];
    case 'Kotlin':
      return [StreamLanguage.define(kotlin)];
    case 'Ruby':
      return [StreamLanguage.define(ruby)];
    case 'Swift':
      return [StreamLanguage.define(swift)];
    default:
      return [];
  }
}

export const EXAMPLE_PROMPTS = [
  'Find the second largest number in an array',
  'Check whether a string is a palindrome',
  'Create a calculator using switch case',
  'Generate the Fibonacci series up to N terms',
  'Sort an array using binary insertion sort',
  'Print a centered pyramid star pattern',
];
