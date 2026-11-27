// src/utils/supabase.ts
import { createClient } from '@supabase/supabase-js';
import { GitHubProjectsService } from '../services/githubProjectsService';
import { PortfolioDataService } from '../services/portfolioDataService';

const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL || '';
const supabaseKey = import.meta.env.SUPABASE_SERVICE_ROLE_KEY || '';

/**
 * Shared Supabase client instance using service role key for full server-side database access.
 */
export const supabase = createClient(supabaseUrl, supabaseKey);

export interface AdminCounts {
  projects: number;
  experience: number;
  skills: number;
  links: number;
}

/**
 * Fetches accurate record counts across projects, experience, skills, and links tables
 * in parallel for AdminLayout tabs and headers.
 * Correctly accounts for active portfolio project mode (database vs hybrid vs github).
 */
export async function getAdminCounts(client: any = supabase): Promise<AdminCounts> {
  const sb = client || supabase;
  try {
    const [portfolioResult, expRes, skillsRes, linksRes] = await Promise.all([
      GitHubProjectsService.getPortfolioProjects(sb).catch(() => ({ projects: [] })),
      PortfolioDataService.getExperiences(sb).catch(() => ({ data: [] })),
      PortfolioDataService.getSkills(sb).catch(() => ({ data: [] })),
      PortfolioDataService.getProjectLinks(sb).catch(() => ({ data: [] })),
    ]);

    const activeProjectCount = Array.isArray(portfolioResult?.projects)
      ? portfolioResult.projects.length
      : 0;

    return {
      projects: activeProjectCount,
      experience: Array.isArray(expRes?.data) ? expRes.data.length : 0,
      skills: Array.isArray(skillsRes?.data) ? skillsRes.data.length : 0,
      links: Array.isArray(linksRes?.data) ? linksRes.data.length : 0,
    };
  } catch (error) {
    console.error('Failed to retrieve admin counts:', error);
    return { projects: 0, experience: 0, skills: 0, links: 0 };
  }
}
