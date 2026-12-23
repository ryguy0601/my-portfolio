import { DEFAULT_THEME, sanitizeTheme } from './theme';

export interface FaviconPalette {
  primary: string;
  secondary: string;
  bodyBg: string;
  cardBg: string;
  borderColor: string;
  textColor: string;
}

export interface FaviconOptions {
  fullBleed?: boolean;
}

/**
 * Normalizes a CSS hex color (#rgb, #rrggbb, #rrggbbaa) to a valid 6-digit
 * lowercase hex string for safe use inside SVG attributes.
 */
function normalizeHex6(value: string | undefined, fallback: string): string {
  const cleaned = (value || '').trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(cleaned)) {
    return `#${cleaned.split('').map((ch) => `${ch}${ch}`).join('').toLowerCase()}`;
  }
  if (/^[0-9a-f]{6}$/i.test(cleaned)) {
    return `#${cleaned.toLowerCase()}`;
  }
  if (/^[0-9a-f]{8}$/i.test(cleaned)) {
    return `#${cleaned.slice(0, 6).toLowerCase()}`;
  }
  return fallback;
}

export function extractFaviconPalette(theme?: Record<string, string>): FaviconPalette {
  const safe = sanitizeTheme(theme);
  return {
    primary: normalizeHex6(safe['--color-primary'], DEFAULT_THEME['--color-primary']),
    secondary: normalizeHex6(safe['--color-secondary'], DEFAULT_THEME['--color-secondary']),
    bodyBg: normalizeHex6(safe['--body-bg'], DEFAULT_THEME['--body-bg']),
    cardBg: normalizeHex6(safe['--card-bg'], DEFAULT_THEME['--card-bg']),
    borderColor: normalizeHex6(safe['--card-border-color'], DEFAULT_THEME['--card-border-color']),
    textColor: normalizeHex6(safe['--body-color'], DEFAULT_THEME['--body-color']),
  };
}

/**
 * Builds the custom geometric "RC." monogram badge SVG using pure vector paths
 * (no <text> elements) so it renders identically across every browser and OS.
 */
export function buildFaviconSvg(
  theme?: Record<string, string>,
  options: FaviconOptions = {}
): string {
  const { primary, secondary, bodyBg, cardBg, borderColor, textColor } =
    extractFaviconPalette(theme);
  const fullBleed = Boolean(options.fullBleed);

  const bgRect = fullBleed
    ? `<rect x="0" y="0" width="64" height="64" fill="url(#rc-bg)"/>`
    : `<rect x="2" y="2" width="60" height="60" rx="14" fill="url(#rc-bg)"/>`;

  const clipShape = fullBleed
    ? `<rect x="0" y="0" width="64" height="64"/>`
    : `<rect x="2" y="2" width="60" height="60" rx="14"/>`;

  const outerFrame = fullBleed
    ? ''
    : `<path d="M16 3H48" stroke="${textColor}" stroke-opacity="0.14" stroke-width="1" stroke-linecap="round"/><rect x="2" y="2" width="60" height="60" rx="14" fill="none" stroke="url(#rc-border)" stroke-width="1.75"/>`;

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="RC.">`,
    `<defs>`,
    `<linearGradient id="rc-bg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">`,
    `<stop offset="0%" stop-color="${cardBg}"/>`,
    `<stop offset="100%" stop-color="${bodyBg}"/>`,
    `</linearGradient>`,
    `<linearGradient id="rc-border" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">`,
    `<stop offset="0%" stop-color="${primary}" stop-opacity="0.55"/>`,
    `<stop offset="50%" stop-color="${borderColor}" stop-opacity="0.95"/>`,
    `<stop offset="100%" stop-color="${primary}" stop-opacity="0.38"/>`,
    `</linearGradient>`,
    `<radialGradient id="rc-glow-primary" cx="51" cy="42" r="24" gradientUnits="userSpaceOnUse">`,
    `<stop offset="0%" stop-color="${primary}" stop-opacity="0.26"/>`,
    `<stop offset="100%" stop-color="${primary}" stop-opacity="0"/>`,
    `</radialGradient>`,
    `<radialGradient id="rc-glow-secondary" cx="12" cy="12" r="22" gradientUnits="userSpaceOnUse">`,
    `<stop offset="0%" stop-color="${secondary}" stop-opacity="0.10"/>`,
    `<stop offset="100%" stop-color="${secondary}" stop-opacity="0"/>`,
    `</radialGradient>`,
    `<linearGradient id="rc-ink" x1="0" y1="19" x2="0" y2="45" gradientUnits="userSpaceOnUse">`,
    `<stop offset="0%" stop-color="${textColor}" stop-opacity="1"/>`,
    `<stop offset="100%" stop-color="${textColor}" stop-opacity="0.84"/>`,
    `</linearGradient>`,
    `<clipPath id="rc-clip">${clipShape}</clipPath>`,
    `</defs>`,
    bgRect,
    `<g clip-path="url(#rc-clip)">`,
    `<rect x="0" y="0" width="64" height="64" fill="url(#rc-glow-primary)"/>`,
    `<rect x="0" y="0" width="64" height="64" fill="url(#rc-glow-secondary)"/>`,
    `<path d="M22 0V64M42 0V64M0 22H64M0 42H64" stroke="${textColor}" stroke-opacity="0.045" stroke-width="1"/>`,
    `</g>`,
    outerFrame,
    `<path fill="url(#rc-ink)" fill-rule="evenodd" d="M9 19H17.5A7.3 7.3 0 0 1 20.1 33.1L25.4 45H20.1L15.2 33.8H13.8V45H9ZM13.8 23.4H17.4A2.9 2.9 0 0 1 17.4 29.2H13.8Z"/>`,
    `<path fill="none" stroke="url(#rc-ink)" stroke-width="4.8" stroke-linecap="butt" d="M43.6 24.4A7.8 10.6 0 1 0 43.6 39.6"/>`,
    `<circle cx="51.2" cy="41.6" r="6.2" fill="${primary}" opacity="0.24"/>`,
    `<circle cx="51.2" cy="41.6" r="3.4" fill="${primary}"/>`,
    `<circle cx="50.2" cy="40.6" r="0.9" fill="#ffffff" opacity="0.55"/>`,
    `</svg>`,
  ].join('');
}

/**
 * Deterministic 8-char hex FNV-1a hash of the active favicon palette for cache busting.
 */
export function getFaviconVersionHash(theme?: Record<string, string>): string {
  const palette = extractFaviconPalette(theme);
  const input = [
    palette.primary,
    palette.secondary,
    palette.bodyBg,
    palette.cardBg,
    palette.borderColor,
    palette.textColor,
  ].join('|');

  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function buildFaviconDataUri(theme?: Record<string, string>): string {
  return `data:image/svg+xml,${encodeURIComponent(buildFaviconSvg(theme))}`;
}
