import type { LanguageItem } from '../types';

export const STORAGE_KEYS = {
  notes: 'devnotes_vault_notes_v1',
  languages: 'devnotes_vault_langs_v1',
  categories: 'devnotes_vault_cats_v1',
  theme: 'devnotes_vault_theme_v1',
  ghConfig: 'devnotes_vault_gh_config_v1',
  ghToken: 'devnotes_vault_gh_token_v1',
} as const;

export const VIBRANT_SWATCHES: string[] = [
  '#f97316',
  '#10b981',
  '#06b6d4',
  '#8b5cf6',
  '#ec4899',
  '#eab308',
  '#ef4444',
  '#14b8a6',
  '#f43f5e',
  '#a855f7',
  '#84cc16',
  '#0ea5e9',
];

export const DEFAULT_LANGUAGES: LanguageItem[] = [
  { name: 'Java', color: '#f97316' },
  { name: 'Spring Boot', color: '#10b981' },
  { name: 'React', color: '#06b6d4' },
  { name: 'TypeScript', color: '#8b5cf6' },
  { name: 'GCP', color: '#14b8a6' },
  { name: 'AEM', color: '#ec4899' },
  { name: 'SQL', color: '#eab308' },
  { name: 'Shell', color: '#22c55e' },
  { name: 'Python', color: '#f59e0b' },
  { name: 'Git', color: '#f43f5e' },
  { name: 'Docker', color: '#0ea5e9' },
];

export const DEFAULT_CATEGORIES: string[] = [
  'Command',
  'Code Snippet',
  'Quick Note',
  'Tip / Suggestion',
  'Troubleshooting / Gotcha',
  'Config',
];
