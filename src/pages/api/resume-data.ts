import type { APIRoute } from 'astro';
import { supabase } from '../../utils/supabase';
import { ResumeService } from '../../services/resumeService';
import { GitHubProjectsService } from '../../services/githubProjectsService';
import { PortfolioDataService } from '../../services/portfolioDataService';

export const prerender = false;

/**
 * Public read-only endpoint returning Ryan's portfolio resume data
 * (profile, experiences, projects, skills, and active resume builder selections)
 * for automated resume tailoring and job-application tooling.
 */
export const GET: APIRoute = async ({ url }) => {
  try {
    const selectedOnly = url.searchParams.get('selectedOnly') === 'true';

    // Warm site configs (including ResumeService) in parallel with experiences & skills
    // before reading ResumeService.getConfig so cold starts don't issue a duplicate query.
    const [, expRes, skillsRes] = await Promise.all([
      PortfolioDataService.warmSiteConfigs(supabase),
      PortfolioDataService.getExperiences(supabase),
      PortfolioDataService.getSkills(supabase),
    ]);

    const [projectsRes, config] = await Promise.all([
      GitHubProjectsService.getPortfolioProjects(supabase),
      ResumeService.getConfig(supabase),
    ]);

    const allExperiences = expRes?.data || [];
    const allSkills = skillsRes?.data || [];
    const allProjects = projectsRes?.projects || [];

    const selectedExpSet = new Set((config.selectedExperiences || []).map(String));
    const selectedSkillSet = new Set((config.selectedSkills || []).map(String));
    const selectedProjectSet = new Set(
      (config.selectedProjects || []).map((id: string) => String(id).trim().toLowerCase())
    );

    const experiences = (
      selectedOnly && selectedExpSet.size > 0
        ? allExperiences.filter((e: any) => selectedExpSet.has(String(e.id)))
        : allExperiences
    ).map((e: any) => ({
      id: e.id,
      company: e.company,
      role: e.role,
      location: e.location,
      start_date: e.start_date,
      end_date: e.end_date,
      is_current:
        typeof e.is_current === 'boolean'
          ? e.is_current
          : /^(present|current)$/i.test(String(e.end_date || '').trim()),
      description: e.description,
      bullets: e.bullets || [],
    }));

    const projects = (
      selectedOnly && selectedProjectSet.size > 0
        ? allProjects.filter((p: any) =>
            [p.id, p.numeric_id, p.slug, p.repo_name].some(
              (v) => v && selectedProjectSet.has(String(v).trim().toLowerCase())
            )
          )
        : allProjects
    ).map((p: any) => ({
      id: p.id,
      slug: p.slug,
      repo_name: p.repo_name,
      title: p.title,
      description: p.description,
      tech_stack: p.tech_stack,
      bullets: p.bullets || [],
      github_url: p.github_url,
      live_url: p.live_url,
      is_featured: Boolean(p.is_featured),
    }));

    const skills =
      selectedOnly && selectedSkillSet.size > 0
        ? allSkills.filter((s: any) => selectedSkillSet.has(String(s.id)))
        : allSkills;

    const groupedSkills: Record<string, string[]> = {};
    for (const s of skills) {
      const cat = s.category || 'General';
      if (!groupedSkills[cat]) groupedSkills[cat] = [];
      if (s.name) groupedSkills[cat].push(s.name);
    }

    const payload = {
      profile: {
        name: config.name,
        location: config.location,
        github: config.github,
        linkedin: config.linkedin,
        portfolio: config.portfolio || 'https://www.ryancuccurullo.com',
        summary: config.summary,
        education: config.education,
      },
      experiences,
      projects,
      skills: {
        grouped: groupedSkills,
        items: skills.map((s: any) => ({
          id: s.id,
          name: s.name,
          category: s.category || 'General',
        })),
      },
      selected: {
        experiences: config.selectedExperiences,
        projects: config.selectedProjects,
        skills: config.selectedSkills,
        tailoredProjects: config.tailoredProjects || [],
        style: config.style,
        compactMode: Boolean(config.compactMode),
        updatedAt: config.updated_at || null,
      },
    };

    return new Response(JSON.stringify(payload), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'public, max-age=300, stale-while-revalidate=600',
        'CDN-Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        'Vercel-CDN-Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    });
  } catch (err) {
    console.error('Failed to serve /api/resume-data:', err);
    return new Response(JSON.stringify({ error: 'Failed to load resume data' }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-store',
      },
    });
  }
};
