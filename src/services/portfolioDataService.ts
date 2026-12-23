// src/services/portfolioDataService.ts
import { DEFAULT_THEME, ThemeService } from './themeService';
import { ResumeService } from './resumeService';
import { GitHubProjectsService } from './githubProjectsService';

const FRESH_TTL_MS = 5 * 60 * 1000; // 5 minutes
const STALE_TTL_MS = 30 * 60 * 1000; // 30 minutes

interface CacheEntry<T> {
  value: T;
  fetchedAt: number;
}

interface CachedFetchOptions<T> {
  forceRefresh?: boolean;
  shouldCache?: (result: T) => boolean;
}

/**
 * Shared server-side in-memory stale-while-revalidate (SWR) cache and
 * in-flight promise deduplication layer for Supabase portfolio tables.
 */
export class PortfolioDataService {
  private static cache = new Map<string, CacheEntry<any>>();
  private static inFlight = new Map<string, Promise<any>>();

  private static async cachedFetch<T>(
    key: string,
    fetcher: () => Promise<T>,
    options: CachedFetchOptions<T> = {}
  ): Promise<T> {
    const now = Date.now();
    const existing = this.cache.get(key) as CacheEntry<T> | undefined;
    const shouldCache = options.shouldCache ?? (() => true);

    if (!options.forceRefresh && existing) {
      const age = now - existing.fetchedAt;
      if (age < FRESH_TTL_MS) {
        return existing.value;
      }

      if (age < STALE_TTL_MS) {
        if (!this.inFlight.has(key)) {
          const refreshPromise = fetcher()
            .then((fresh) => {
              if (shouldCache(fresh)) {
                this.cache.set(key, { value: fresh, fetchedAt: Date.now() });
              }
              return fresh;
            })
            .catch(() => existing.value)
            .finally(() => {
              this.inFlight.delete(key);
            });
          this.inFlight.set(key, refreshPromise);
        }
        return existing.value;
      }
    }

    if (!options.forceRefresh) {
      const pending = this.inFlight.get(key) as Promise<T> | undefined;
      if (pending) {
        return pending;
      }
    }

    const promise = (async () => {
      try {
        const result = await fetcher();
        if (shouldCache(result)) {
          this.cache.set(key, { value: result, fetchedAt: Date.now() });
        }
        return result;
      } catch (err) {
        if (existing) {
          return existing.value;
        }
        throw err;
      } finally {
        this.inFlight.delete(key);
      }
    })();

    if (!options.forceRefresh) {
      this.inFlight.set(key, promise);
    }

    return promise;
  }

  /**
   * Primes ThemeService, GitHubProjectsService config, and ResumeService config
   * in a single batched `site_theme` query when any of those caches are cold/stale.
   */
  static async warmSiteConfigs(supabaseClient: any): Promise<void> {
    if (
      ThemeService.isCacheValid() &&
      GitHubProjectsService.isConfigCacheValid() &&
      ResumeService.isCacheValid()
    ) {
      return;
    }

    const pending = this.inFlight.get('site_configs');
    if (pending) {
      return pending;
    }

    const promise = (async () => {
      try {
        const { data, error } = await supabaseClient
          .from('site_theme')
          .select('id, variables')
          .in('id', ['default', 'github_config', 'resume_config']);

        if (error) throw error;

        const byId = new Map<string, any>();
        for (const row of data || []) {
          if (row?.id) {
            byId.set(row.id, row.variables);
          }
        }

        if (!ThemeService.isCacheValid()) {
          ThemeService.setCachedTheme(byId.get('default') || DEFAULT_THEME);
        }
        if (!GitHubProjectsService.isConfigCacheValid()) {
          GitHubProjectsService.setCachedConfig(byId.get('github_config'));
        }
        if (!ResumeService.isCacheValid()) {
          ResumeService.setCachedConfig(byId.get('resume_config'));
        }
      } catch (err) {
        console.error('Failed to warm site configs from Supabase:', err);
      } finally {
        this.inFlight.delete('site_configs');
      }
    })();

    this.inFlight.set('site_configs', promise);
    return promise;
  }

  static async getSkills(
    supabaseClient: any,
    options: { forceRefresh?: boolean } = {}
  ): Promise<{ data: any[]; error: any }> {
    return this.cachedFetch(
      'skills',
      async () => {
        const { data, error } = await supabaseClient
          .from('skills')
          .select('*')
          .order('category', { ascending: true })
          .order('order_index', { ascending: true });
        return { data: data || [], error: error || null };
      },
      {
        forceRefresh: options.forceRefresh,
        shouldCache: (res) => !res.error,
      }
    );
  }

  static async getExperiences(
    supabaseClient: any,
    options: { forceRefresh?: boolean } = {}
  ): Promise<{ data: any[]; error: any }> {
    return this.cachedFetch(
      'experiences',
      async () => {
        const { data, error } = await supabaseClient
          .from('work_experience')
          .select('*')
          .order('order_index', { ascending: true });
        return { data: data || [], error: error || null };
      },
      {
        forceRefresh: options.forceRefresh,
        shouldCache: (res) => !res.error,
      }
    );
  }

  static async getProjectsWithExperience(
    supabaseClient: any,
    options: { forceRefresh?: boolean } = {}
  ): Promise<{ data: any[]; error: any }> {
    return this.cachedFetch(
      'projects',
      async () => {
        const { data, error } = await supabaseClient
          .from('projects')
          .select(`
            *,
            project_experience (
              work_experience (*)
            )
          `)
          .order('id', { ascending: false });

        if (!error) {
          return { data: data || [], error: null };
        }

        const fallback = await supabaseClient
          .from('projects')
          .select('*')
          .order('id', { ascending: false });
        return { data: fallback.data || [], error: fallback.error || null };
      },
      {
        forceRefresh: options.forceRefresh,
        shouldCache: (res) => !res.error,
      }
    );
  }

  static async getProjectLinks(
    supabaseClient: any,
    options: { forceRefresh?: boolean } = {}
  ): Promise<{ data: any[]; error: any }> {
    return this.cachedFetch(
      'project_links',
      async () => {
        const { data, error } = await supabaseClient
          .from('project_experience')
          .select('*, projects(title), work_experience(company, role)');
        return { data: data || [], error: error || null };
      },
      {
        forceRefresh: options.forceRefresh,
        shouldCache: (res) => !res.error,
      }
    );
  }

  static invalidateSkills(): void {
    this.cache.delete('skills');
    this.inFlight.delete('skills');
  }

  static invalidateExperiences(): void {
    this.cache.delete('experiences');
    this.inFlight.delete('experiences');
    this.cache.delete('project_links');
    this.inFlight.delete('project_links');
    this.cache.delete('projects');
    this.inFlight.delete('projects');
    GitHubProjectsService.invalidateProjectsCache();
  }

  static invalidateProjects(): void {
    this.cache.delete('projects');
    this.inFlight.delete('projects');
    GitHubProjectsService.invalidateProjectsCache();
  }

  static invalidateLinks(): void {
    this.cache.delete('project_links');
    this.inFlight.delete('project_links');
    this.cache.delete('projects');
    this.inFlight.delete('projects');
    GitHubProjectsService.invalidateProjectsCache();
  }

  static invalidateAll(): void {
    this.cache.clear();
    this.inFlight.clear();
    GitHubProjectsService.clearCache();
    ThemeService.invalidateCache();
    ResumeService.invalidateCache();
  }
}
