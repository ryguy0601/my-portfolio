// src/utils/text.ts

/**
 * Escapes the five HTML-significant characters. Kept dependency-free so it can
 * be imported from client-side bundles without pulling in a DOM implementation.
 */
export function escapeHtml(text: string | null | undefined): string {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Escapes the five XML-significant characters for sitemap / XML output.
 */
export function escapeXml(text: string | null | undefined): string {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Safely serializes data for embedding inside an inline `<script>` element
 * (e.g. `type="application/json"` or `type="application/ld+json"`), preventing
 * `</script>` breakout attacks.
 */
export function safeJsonForScript(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

/**
 * Validates that a URL uses http: or https: and returns the normalized href
 * (or '' when invalid/disallowed). When `ensureHttp` is true, bare host/path
 * inputs without a scheme are prefixed with `https://`.
 */
export function safeHttpUrl(raw: string | null | undefined, ensureHttp = false): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  const candidate =
    ensureHttp && !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)
      ? `https://${trimmed}`
      : trimmed;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return '';
    }
    return parsed.href;
  } catch {
    return '';
  }
}

/**
 * Converts a string title into a clean URL-friendly slug.
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/**
 * Splits multiline string text into an array of clean bullet points.
 */
export function splitLines(text: string | null | undefined): string[] {
  if (!text) return [];
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

/**
 * Formats Markdown bold syntax (**text** or __text__) into HTML <strong> tags.
 * Input is HTML-escaped first so this is safe to use with `set:html`.
 */
export function formatMarkdownBold(text: string | null | undefined): string {
  if (!text) return '';
  return escapeHtml(text)
    .replace(/\*\*(.*?)\*\*/gs, '<strong class="fw-bold">$1</strong>')
    .replace(/__(.*?)__/gs, '<strong class="fw-bold">$1</strong>')
    .replace(/\r?\n/g, '<br />');
}

/**
 * Splits comma-separated values into a clean trimmed string array.
 */
export function splitCommaList(text: string | null | undefined): string[] {
  if (!text) return [];
  return text
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}
