// src/utils/projectSearch.ts
import { normalizeSkillKey } from './skills';

/**
 * Common developer synonym groups so searching "csharp" matches "C#",
 * "dotnet" matches ".NET 6" / "ASP.NET Core", "postgres" matches "PostgreSQL", etc.
 */
export const SKILL_ALIAS_GROUPS: readonly (readonly string[])[] = [
  ['c#', 'csharp', 'c-sharp'],
  ['.net', 'dotnet', 'asp.net', 'aspnet', 'asp.net core', 'dotnet core'],
  ['javascript', 'js', 'ecmascript'],
  ['typescript', 'ts'],
  ['python', 'py'],
  ['postgresql', 'postgres', 'psql'],
  ['sql server', 'mssql', 't-sql', 'tsql'],
  ['kubernetes', 'k8s'],
  ['tailwindcss', 'tailwind'],
  ['node.js', 'nodejs', 'node'],
  ['react.js', 'reactjs', 'react'],
  ['next.js', 'nextjs', 'next'],
  ['vue.js', 'vuejs', 'vue'],
  ['c++', 'cpp'],
  ['html5', 'html'],
  ['css3', 'css'],
  ['scss', 'sass'],
  ['github actions', 'gh actions', 'ci/cd'],
];

/**
 * Given a single search term, returns the unique list of lowercase terms
 * including its normalized key and any exact-matching alias group entries.
 */
export function getAliasTerms(term: string): string[] {
  const lower = term.trim().toLowerCase();
  if (!lower) return [];

  const normalized = normalizeSkillKey(lower);
  const terms = new Set<string>([lower, normalized]);

  for (const group of SKILL_ALIAS_GROUPS) {
    const matchesGroup = group.some((entry) => {
      const entryLower = entry.toLowerCase();
      return entryLower === lower || normalizeSkillKey(entryLower) === normalized;
    });
    if (matchesGroup) {
      for (const entry of group) {
        const entryLower = entry.toLowerCase();
        terms.add(entryLower);
        terms.add(normalizeSkillKey(entryLower));
      }
    }
  }

  return Array.from(terms).filter(Boolean);
}

/**
 * Splits a raw search query on whitespace/commas and expands each token
 * with its alias terms (AND across groups, OR within each group).
 */
export function expandSearchTokens(rawQuery: string): string[][] {
  return rawQuery
    .trim()
    .toLowerCase()
    .split(/[\s,]+/)
    .filter(Boolean)
    .map(getAliasTerms);
}

/**
 * Builds a lowercased search haystack for a skill name that includes its
 * raw name, normalized key, and any alias group synonyms whose entries appear
 * in the skill name (e.g. ".NET 6" gets "dotnet", "asp.net", etc.).
 */
export function buildSkillSearchHaystack(skillName: string): string {
  const lower = skillName.trim().toLowerCase();
  if (!lower) return '';

  const normalized = normalizeSkillKey(lower);
  const terms = new Set<string>([lower, normalized]);

  for (const group of SKILL_ALIAS_GROUPS) {
    const matchesGroup = group.some((entry) => {
      const entryLower = entry.toLowerCase();
      return (
        entryLower === lower ||
        normalizeSkillKey(entryLower) === normalized ||
        (entryLower.length >= 2 && lower.includes(entryLower))
      );
    });
    if (matchesGroup) {
      for (const entry of group) {
        const entryLower = entry.toLowerCase();
        terms.add(entryLower);
        terms.add(normalizeSkillKey(entryLower));
      }
    }
  }

  return Array.from(terms).filter(Boolean).join(' ');
}

export function matchesAllTokenGroups(haystack: string, tokenGroups: string[][]): boolean {
  if (tokenGroups.length === 0) return true;
  return tokenGroups.every((group) => group.some((term) => haystack.includes(term)));
}

export function matchesAnyTokenGroup(haystack: string, tokenGroups: string[][]): boolean {
  if (tokenGroups.length === 0) return false;
  return tokenGroups.some((group) => group.some((term) => haystack.includes(term)));
}

/**
 * Checks if a raw query (or any of its alias group terms / normalized key)
 * matches one of the provided skill names exactly.
 */
export function findExactMatchingSkill(rawQuery: string, skillNames: string[]): string | null {
  const lower = rawQuery.trim().toLowerCase();
  if (!lower) return null;

  const queryAliases = new Set(getAliasTerms(lower));
  const queryNormalized = normalizeSkillKey(lower);

  for (const name of skillNames) {
    const nameLower = name.trim().toLowerCase();
    const nameNormalized = normalizeSkillKey(nameLower);
    if (
      nameLower === lower ||
      nameNormalized === queryNormalized ||
      queryAliases.has(nameLower) ||
      queryAliases.has(nameNormalized)
    ) {
      return name;
    }
  }

  return null;
}
