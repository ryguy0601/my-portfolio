import type { APIRoute } from 'astro';
import { supabase } from '../utils/supabase';
import { ThemeService, DEFAULT_THEME } from '../services/themeService';
import { buildFaviconSvg } from '../utils/favicon';

export const GET: APIRoute = async () => {
  let theme: Record<string, string> = { ...DEFAULT_THEME };

  try {
    theme = await ThemeService.getTheme(supabase);
  } catch (error) {
    console.error('[favicon-dynamic.svg] Falling back to DEFAULT_THEME:', error);
  }

  return new Response(buildFaviconSvg(theme), {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600',
    },
  });
};
