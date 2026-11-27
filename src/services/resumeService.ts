// src/services/resumeService.ts
export interface ResumeConfig {
  name: string;
  location: string;
  phone: string;
  email: string;
  github: string;
  linkedin: string;
  portfolio: string;
  summary: string;
  education: string;
  style: 'modern' | 'classic' | 'minimal';
  compactMode?: boolean;
  coverLetter?: string;
  selectedProjects: string[];
  tailoredProjects?: Array<{
    id: string;
    title: string;
    tech_stack: string;
    bullets: string[];
  }>;
  selectedExperiences: string[];
  selectedSkills: string[];
  updated_at?: string;
}

export const DEFAULT_RESUME_CONFIG: ResumeConfig = {
  name: "Ryan Cuccurullo",
  location: "Long Island, NY",
  phone: "(631) 933-2374",
  email: "ryan.cuccu@gmail.com",
  github: "https://github.com/ryguy0601",
  linkedin: "https://www.linkedin.com/in/ryan-cuccurullo-48b242261/",
  portfolio: "",
  summary: "Full-Stack Software Engineer and Computer Science graduate with enterprise experience architecting .NET web applications, Python automation platforms, AI-powered solutions, and developer tools. Proven track record in modernizing legacy enterprise systems, building real-time telemetry dashboards, and automating regulatory compliance workflows across C#, ASP.NET Core, Blazor, Python, TypeScript, React, and SQL.",
  education: "FARMINGDALE STATE COLLEGE (SUNY) — Farmingdale, NY\nB.S. in Computer Programming & Information Systems — Graduated July 2026",
  style: "modern",
  compactMode: false,
  coverLetter: "",
  selectedProjects: [],
  selectedExperiences: [],
  selectedSkills: []
};

/**
 * Merges persisted values over the defaults while ignoring `null`/`undefined`.
 *
 * A shallow spread lets stored `null`s silently clobber the defaults, which then
 * crashes callers doing `.length` on what should be an array.
 */
function mergeResumeConfig(persisted: Record<string, any> | null | undefined): ResumeConfig {
  const overrides: Record<string, any> = {};
  for (const [key, value] of Object.entries(persisted || {})) {
    if (value === null || value === undefined) continue;
    if (Array.isArray(value) && value.length === 0) continue;
    overrides[key] = value;
  }
  return { ...DEFAULT_RESUME_CONFIG, ...overrides } as ResumeConfig;
}

const DEFAULT_TTL_MS = 10 * 60 * 1000;
const STALE_TTL_MS = 30 * 60 * 1000;

export class ResumeService {
  private static cachedConfig: ResumeConfig | null = null;
  private static cachedTimestamp: number = 0;
  private static inFlightConfig: Promise<ResumeConfig> | null = null;

  static isCacheValid(ttlMs: number = DEFAULT_TTL_MS): boolean {
    return Boolean(this.cachedConfig && Date.now() - this.cachedTimestamp < ttlMs);
  }

  static setCachedConfig(persisted: Record<string, any> | null | undefined): void {
    this.cachedConfig = mergeResumeConfig(persisted);
    this.cachedTimestamp = Date.now();
  }

  static invalidateCache(): void {
    this.cachedConfig = null;
    this.cachedTimestamp = 0;
    this.inFlightConfig = null;
  }

  private static async fetchAndCacheConfig(supabaseClient: any): Promise<ResumeConfig> {
    if (this.inFlightConfig) {
      return this.inFlightConfig;
    }

    this.inFlightConfig = (async () => {
      try {
        const { data, error } = await supabaseClient
          .from('site_theme')
          .select('variables')
          .eq('id', 'resume_config')
          .maybeSingle();

        if (error) throw error;
        const merged =
          data && data.variables && typeof data.variables === 'object'
            ? mergeResumeConfig(data.variables)
            : { ...DEFAULT_RESUME_CONFIG };
        this.cachedConfig = merged;
        this.cachedTimestamp = Date.now();
        return { ...merged };
      } finally {
        this.inFlightConfig = null;
      }
    })();

    return this.inFlightConfig;
  }

  static async getConfig(
    supabaseClient: any,
    options: { forceRefresh?: boolean } = {}
  ): Promise<ResumeConfig> {
    const now = Date.now();
    const age = this.cachedConfig ? now - this.cachedTimestamp : Infinity;

    if (!options.forceRefresh && this.cachedConfig && age < DEFAULT_TTL_MS) {
      return { ...this.cachedConfig };
    }

    if (!options.forceRefresh && this.cachedConfig && age < STALE_TTL_MS) {
      if (!this.inFlightConfig) {
        this.fetchAndCacheConfig(supabaseClient).catch((err) => {
          console.error('Background resume config refresh failed:', err);
        });
      }
      return { ...this.cachedConfig };
    }

    try {
      return await this.fetchAndCacheConfig(supabaseClient);
    } catch (err) {
      console.error('Error fetching resume config from Supabase:', err);
      if (this.cachedConfig) {
        return { ...this.cachedConfig };
      }
    }
    return { ...DEFAULT_RESUME_CONFIG };
  }

  static async saveConfig(supabaseClient: any, config: Partial<ResumeConfig>): Promise<{ success: boolean; config: ResumeConfig; error?: any }> {
    try {
      const fullConfig: ResumeConfig = {
        ...mergeResumeConfig(config as Record<string, any>),
        updated_at: new Date().toISOString()
      };

      const { error } = await supabaseClient
        .from('site_theme')
        .upsert({
          id: 'resume_config',
          variables: fullConfig,
          updated_at: new Date().toISOString()
        });

      if (error) throw error;
      this.setCachedConfig(fullConfig);
      return { success: true, config: fullConfig };
    } catch (error) {
      console.error('Failed to save resume config to database:', error);
      return { success: false, config: mergeResumeConfig(config as Record<string, any>), error };
    }
  }
}
