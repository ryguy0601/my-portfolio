import type { APIRoute } from 'astro';
import { supabase } from '../utils/supabase';
import { ThemeService, DEFAULT_THEME } from '../services/themeService';
import { buildFaviconSvg, getFaviconVersionHash } from '../utils/favicon';

export const GET: APIRoute = async ({ url }) => {
  const requestedVersion = url.searchParams.get('v');
  let theme: Record<string, string> = { ...DEFAULT_THEME };

  try {
    theme = await ThemeService.getTheme(supabase);
    if (requestedVersion && getFaviconVersionHash(theme) !== requestedVersion) {
      theme = await ThemeService.getTheme(supabase, { forceRefresh: true });
    }
  } catch (error) {
    console.error('[favicon-dynamic.svg] Falling back to DEFAULT_THEME:', error);
  }

  const versionMatches = Boolean(requestedVersion && getFaviconVersionHash(theme) === requestedVersion);

  return new Response(buildFaviconSvg(theme), {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': versionMatches
        ? 'public, max-age=3600, stale-while-revalidate=86400'
        : 'public, max-age=0, must-revalidate',
    },
  });
};
