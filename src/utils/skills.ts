// src/utils/skills.ts

export interface Skill {
  id?: number;
  name: string;
  category: string;
  order_index?: number;
}

/**
 * Groups any collection of skill records by their category property.
 */
export function groupSkillsByCategory<T extends { category?: string }>(
  skills: T[] | null | undefined
): Record<string, T[]> {
  const grouped: Record<string, T[]> = {};
  if (!skills) return grouped;

  for (const item of skills) {
    const category = item.category?.trim() || 'General';
    if (!grouped[category]) {
      grouped[category] = [];
    }
    grouped[category].push(item);
  }

  return grouped;
}

/**
 * Extracts and sorts unique categories from a collection of skills.
 */
export function extractUniqueCategories(
  skills: Array<{ category?: string }> | null | undefined
): string[] {
  if (!skills) return [];
  const categories = skills.map((s) => s.category?.trim()).filter(Boolean) as string[];
  return Array.from(new Set(categories)).sort();
}

export function normalizeSkillKey(raw: string): string {
  const k = raw.trim().toLowerCase().replace(/\s+/g, '');
  if (k === 'html5' || k === 'html') return 'html';
  if (k === 'css3' || k === 'css') return 'css';
  if (k === 'node.js' || k === 'nodejs' || k === 'node') return 'node';
  if (k === 'react.js' || k === 'reactjs' || k === 'react') return 'react';
  if (k === 'next.js' || k === 'nextjs' || k === 'next') return 'next';
  if (k === 'vue.js' || k === 'vuejs' || k === 'vue') return 'vue';
  if (k === 'c#' || k === 'csharp') return 'c#';
  if (k === '.net' || k === 'dotnet' || k === '.netcore' || k === 'dotnetcore') return '.net';
  return k;
}
