// src/utils/sanitize.ts
import { marked } from 'marked';

const ALLOWED_TAGS = new Set([
  'a', 'abbr', 'b', 'blockquote', 'br', 'caption', 'code', 'col', 'colgroup',
  'dd', 'del', 'details', 'div', 'dl', 'dt', 'em', 'figcaption', 'figure',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr', 'i', 'img', 'ins', 'kbd', 'li',
  'mark', 'ol', 'p', 'pre', 'q', 's', 'samp', 'small', 'span', 'strong',
  'sub', 'summary', 'sup', 'table', 'tbody', 'td', 'tfoot', 'th', 'thead',
  'tr', 'u', 'ul',
]);

const VOID_TAGS = new Set(['br', 'hr', 'img', 'col']);

/**
 * Non-void dangerous tags whose inner text/content should also be discarded.
 * Void or unclosed tags (e.g. embed, input) are intentionally excluded so they
 * cannot swallow the rest of the document if unclosed.
 */
const DROP_CONTENT_TAGS = new Set([
  'script', 'style', 'iframe', 'object', 'noscript', 'template',
  'textarea', 'title', 'xmp', 'svg', 'math',
]);

const GLOBAL_ALLOWED_ATTRS = new Set(['class', 'id']);

const TAG_ALLOWED_ATTRS: Record<string, Set<string>> = {
  a: new Set(['href', 'target', 'rel', 'title']),
  img: new Set(['src', 'alt', 'title', 'width', 'height', 'loading']),
  th: new Set(['align', 'colspan', 'rowspan']),
  td: new Set(['align', 'colspan', 'rowspan']),
  div: new Set(['align']),
  p: new Set(['align']),
  h1: new Set(['align']),
  h2: new Set(['align']),
  h3: new Set(['align']),
  h4: new Set(['align']),
  h5: new Set(['align']),
  h6: new Set(['align']),
  ol: new Set(['start']),
  details: new Set(['open']),
};

const BOOLEAN_ATTRS = new Set(['open']);
const ALLOWED_TARGETS = new Set(['_blank', '_self', '_parent', '_top']);
const ALLOWED_ALIGNS = new Set(['left', 'center', 'right', 'justify']);
const ALLOWED_LOADINGS = new Set(['lazy', 'eager']);

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  colon: ':',
  tab: '\t',
  newline: '\n',
  sol: '/',
  bsol: '\\',
};

function decodeBasicEntitiesOnce(value: string): string {
  return value.replace(
    /&(amp|lt|gt|quot|apos|#39|#x27);/gi,
    (_m, ent: string) => {
      const lower = ent.toLowerCase();
      if (lower === '#39' || lower === '#x27') return "'";
      return NAMED_ENTITIES[lower] ?? _m;
    }
  );
}

function escapeAttrValue(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Decodes numeric and key named entities (up to 2 passes) so obfuscated
 * schemes like `&#106;avascript:` or `javascript&colon;` cannot bypass checks.
 */
function decodeEntitiesForCheck(value: string): string {
  let current = value;
  for (let pass = 0; pass < 2; pass++) {
    const next = current.replace(
      /&(?:#x([0-9a-f]+);?|#([0-9]+);?|([a-z]+);?)/gi,
      (match, hex: string | undefined, dec: string | undefined, named: string | undefined) => {
        if (hex !== undefined) {
          const cp = parseInt(hex, 16);
          if (!Number.isFinite(cp) || cp < 0 || cp > 0x10ffff || (cp >= 0xd800 && cp <= 0xdfff)) {
            return '';
          }
          return String.fromCodePoint(cp);
        }
        if (dec !== undefined) {
          const cp = parseInt(dec, 10);
          if (!Number.isFinite(cp) || cp < 0 || cp > 0x10ffff || (cp >= 0xd800 && cp <= 0xdfff)) {
            return '';
          }
          return String.fromCodePoint(cp);
        }
        if (named !== undefined) {
          const mapped = NAMED_ENTITIES[named.toLowerCase()];
          if (mapped !== undefined) return mapped;
        }
        return match;
      }
    );
    if (next === current) break;
    current = next;
  }
  return current;
}

/**
 * Validates href/src URLs against allowed schemes and blocks protocol-relative
 * or backslash-obfuscated URLs.
 */
function isSafeUrl(rawValue: string, tagName: string): boolean {
  const decoded = decodeEntitiesForCheck(rawValue);
  // Strip ASCII control characters and whitespace before inspecting the scheme
  const normalized = decoded.replace(/[\u0000-\u0020\u007f]+/g, '');
  if (!normalized) return false;

  // Reject protocol-relative URLs and backslash tricks
  if (normalized.startsWith('//') || normalized.startsWith('/\\') || normalized.startsWith('\\')) {
    return false;
  }

  // Check scheme if a colon appears before the first '/', '?', or '#'
  const colonIdx = normalized.indexOf(':');
  const firstDelimiter = normalized.search(/[/?#]/);
  if (colonIdx !== -1 && (firstDelimiter === -1 || colonIdx < firstDelimiter)) {
    const schemeMatch = normalized.match(/^([a-z][a-z0-9+.-]*):/i);
    if (!schemeMatch) return false;
    const scheme = schemeMatch[1].toLowerCase();
    const allowedSchemes = tagName === 'img'
      ? ['http', 'https']
      : ['http', 'https', 'mailto', 'tel'];
    return allowedSchemes.includes(scheme);
  }

  return true;
}

interface ParsedTag {
  isClosing: boolean;
  isSelfClosing: boolean;
  tagName: string;
  attrs: Array<[string, string | null]>;
  nextIndex: number;
}

function isTagNameStart(ch: string): boolean {
  return (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z');
}

function isTagNameChar(ch: string): boolean {
  return (
    (ch >= 'a' && ch <= 'z') ||
    (ch >= 'A' && ch <= 'Z') ||
    (ch >= '0' && ch <= '9') ||
    ch === '-' ||
    ch === ':'
  );
}

function isWhitespace(ch: string): boolean {
  return ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r' || ch === '\f';
}

function parseTagAt(html: string, start: number): ParsedTag | null {
  const len = html.length;
  let i = start + 1;
  if (i >= len) return null;

  let isClosing = false;
  if (html[i] === '/') {
    isClosing = true;
    i++;
  }

  if (i >= len || !isTagNameStart(html[i])) {
    return null;
  }

  const nameStart = i;
  while (i < len && isTagNameChar(html[i])) {
    i++;
  }
  const tagName = html.slice(nameStart, i).toLowerCase();

  const attrs: Array<[string, string | null]> = [];
  const seenAttrs = new Set<string>();

  while (i < len) {
    while (i < len && isWhitespace(html[i])) i++;
    if (i >= len) return null;

    if (html[i] === '>') {
      return { isClosing, isSelfClosing: false, tagName, attrs, nextIndex: i + 1 };
    }

    if (html[i] === '/' && html[i + 1] === '>') {
      return { isClosing, isSelfClosing: true, tagName, attrs, nextIndex: i + 2 };
    }

    // Ignore stray slashes before attributes
    if (html[i] === '/') {
      i++;
      continue;
    }

    const attrStart = i;
    while (
      i < len &&
      !isWhitespace(html[i]) &&
      html[i] !== '=' &&
      html[i] !== '>' &&
      !(html[i] === '/' && html[i + 1] === '>')
    ) {
      i++;
    }

    const attrName = html.slice(attrStart, i).toLowerCase();
    if (!attrName) {
      i++;
      continue;
    }

    while (i < len && isWhitespace(html[i])) i++;

    let attrValue: string | null = null;
    if (i < len && html[i] === '=') {
      i++;
      while (i < len && isWhitespace(html[i])) i++;
      if (i < len && (html[i] === '"' || html[i] === "'")) {
        const quote = html[i];
        i++;
        const valStart = i;
        while (i < len && html[i] !== quote) i++;
        attrValue = html.slice(valStart, i);
        if (i < len && html[i] === quote) i++;
      } else {
        const valStart = i;
        while (i < len && !isWhitespace(html[i]) && html[i] !== '>') i++;
        attrValue = html.slice(valStart, i);
      }
    }

    if (!isClosing && !seenAttrs.has(attrName)) {
      seenAttrs.add(attrName);
      attrs.push([attrName, attrValue]);
    }
  }

  return null;
}

function buildSanitizedAttrs(tagName: string, attrs: Array<[string, string | null]>): string {
  const tagAllowed = TAG_ALLOWED_ATTRS[tagName];
  const kept = new Map<string, string | null>();

  for (const [rawName, rawVal] of attrs) {
    const isAllowed = GLOBAL_ALLOWED_ATTRS.has(rawName) || (tagAllowed?.has(rawName) ?? false);
    if (!isAllowed) continue;

    if (BOOLEAN_ATTRS.has(rawName)) {
      kept.set(rawName, null);
      continue;
    }

    if (rawVal === null) continue;
    const decodedVal = decodeBasicEntitiesOnce(rawVal);

    if ((rawName === 'href' || rawName === 'src') && !isSafeUrl(rawVal, tagName)) {
      continue;
    }

    if (rawName === 'target') {
      const lower = decodedVal.trim().toLowerCase();
      if (!ALLOWED_TARGETS.has(lower)) continue;
      kept.set(rawName, lower);
      continue;
    }

    if (rawName === 'align') {
      const lower = decodedVal.trim().toLowerCase();
      if (!ALLOWED_ALIGNS.has(lower)) continue;
      kept.set(rawName, lower);
      continue;
    }

    if (rawName === 'loading' && tagName === 'img') {
      const lower = decodedVal.trim().toLowerCase();
      if (!ALLOWED_LOADINGS.has(lower)) continue;
      kept.set(rawName, lower);
      continue;
    }

    if ((rawName === 'colspan' || rawName === 'rowspan' || rawName === 'start') && !/^\d+$/.test(decodedVal.trim())) {
      continue;
    }

    if ((rawName === 'width' || rawName === 'height') && tagName === 'img' && !/^\d{1,4}$/.test(decodedVal.trim())) {
      continue;
    }

    if (rawName === 'id') {
      const cleanedId = decodedVal.trim().replace(/[^a-zA-Z0-9_-]/g, '');
      if (!cleanedId) continue;
      kept.set(rawName, cleanedId.startsWith('user-content-') ? cleanedId : `user-content-${cleanedId}`);
      continue;
    }

    if (rawName === 'class') {
      const safeClasses = decodedVal
        .split(/\s+/)
        .filter((cls) => /^language-[a-z0-9_+-]+$/i.test(cls) || /^markdown-alert(?:-[a-z]+)?$/i.test(cls));
      if (safeClasses.length === 0) continue;
      kept.set(rawName, safeClasses.join(' '));
      continue;
    }

    kept.set(rawName, decodedVal);
  }

  if (tagName === 'a' && kept.get('target') === '_blank') {
    const existingRel = (kept.get('rel') || '')
      .split(/\s+/)
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);
    if (!existingRel.includes('noopener')) existingRel.push('noopener');
    if (!existingRel.includes('noreferrer')) existingRel.push('noreferrer');
    kept.set('rel', existingRel.join(' '));
  }

  if (kept.size === 0) return '';

  let result = '';
  for (const [name, val] of kept.entries()) {
    if (val === null) {
      result += ` ${name}`;
    } else {
      result += ` ${name}="${escapeAttrValue(val)}"`;
    }
  }
  return result;
}

/**
 * Zero-dependency, parser-based HTML sanitizer that enforces a strict tag,
 * attribute, and URL-scheme allowlist without relying on CJS/DOM packages.
 */
export function sanitizeHtml(html: string): string {
  if (!html) return '';

  const len = html.length;
  const out: string[] = [];
  const openStack: string[] = [];
  const dropStack: string[] = [];
  let i = 0;

  while (i < len) {
    const lt = html.indexOf('<', i);
    if (lt === -1) {
      if (dropStack.length === 0) {
        out.push(html.slice(i));
      }
      break;
    }

    if (lt > i && dropStack.length === 0) {
      out.push(html.slice(i, lt));
    }

    // Strip HTML comments <!-- ... -->
    if (html.startsWith('<!--', lt)) {
      const endComment = html.indexOf('-->', lt + 4);
      i = endComment === -1 ? len : endComment + 3;
      continue;
    }

    // Strip DOCTYPE / CDATA / declarations <!...> and processing instructions <?...>
    if (html[lt + 1] === '!' || html[lt + 1] === '?') {
      const endDecl = html.indexOf('>', lt + 2);
      i = endDecl === -1 ? len : endDecl + 1;
      continue;
    }

    const parsed = parseTagAt(html, lt);
    if (!parsed) {
      if (dropStack.length === 0) {
        out.push('&lt;');
      }
      i = lt + 1;
      continue;
    }

    const { isClosing, isSelfClosing, tagName, attrs, nextIndex } = parsed;
    i = nextIndex;

    if (dropStack.length > 0) {
      if (!isClosing && !isSelfClosing && DROP_CONTENT_TAGS.has(tagName)) {
        dropStack.push(tagName);
      } else if (isClosing) {
        for (let idx = dropStack.length - 1; idx >= 0; idx--) {
          if (dropStack[idx] === tagName) {
            dropStack.length = idx;
            break;
          }
        }
      }
      continue;
    }

    if (!isClosing && DROP_CONTENT_TAGS.has(tagName)) {
      if (!isSelfClosing) dropStack.push(tagName);
      continue;
    }

    if (!ALLOWED_TAGS.has(tagName)) {
      continue;
    }

    if (isClosing) {
      if (VOID_TAGS.has(tagName)) continue;
      let matchIdx = -1;
      for (let idx = openStack.length - 1; idx >= 0; idx--) {
        if (openStack[idx] === tagName) {
          matchIdx = idx;
          break;
        }
      }
      if (matchIdx !== -1) {
        while (openStack.length > matchIdx) {
          const closing = openStack.pop()!;
          out.push(`</${closing}>`);
        }
      }
      continue;
    }

    const attrStr = buildSanitizedAttrs(tagName, attrs);
    out.push(`<${tagName}${attrStr}>`);
    if (!VOID_TAGS.has(tagName)) {
      openStack.push(tagName);
    }
  }

  while (openStack.length > 0) {
    out.push(`</${openStack.pop()!}>`);
  }

  return out.join('');
}

/**
 * Transforms GitHub alert blockquotes into styled alert cards:
 * > [!NOTE] -> <div class="gfm-alert gfm-alert-note">...
 * > [!TIP] -> <div class="gfm-alert gfm-alert-tip">...
 * > [!IMPORTANT] -> <div class="gfm-alert gfm-alert-important">...
 * > [!WARNING] -> <div class="gfm-alert gfm-alert-warning">...
 * > [!CAUTION] -> <div class="gfm-alert gfm-alert-caution">...
 */
function transformGfmAlerts(html: string): string {
  const alertRegex = /<blockquote>\s*<p>\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*(?:<br\s*\/?>)?([\s\S]*?)<\/p>\s*<\/blockquote>/gi;

  return html.replace(alertRegex, (_match, type, content) => {
    const typeUpper = type.toUpperCase();
    const typeLower = type.toLowerCase();

    let iconSvg = '';
    let label = typeUpper;

    if (typeUpper === 'NOTE') {
      iconSvg = '<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8zm8-6.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM6.5 7.75A.75.75 0 0 1 7.25 7h1a.75.75 0 0 1 .75.75v2.75h.25a.75.75 0 0 1 0 1.5h-2.5a.75.75 0 0 1 0-1.5h.25v-2h-.25a.75.75 0 0 1-.75-.75zM8 6a1 1 0 1 1 0-2 1 1 0 0 1 0 2z"/></svg>';
      label = 'Note';
    } else if (typeUpper === 'TIP') {
      iconSvg = '<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M8 1.5c-2.363 0-4 1.69-4 3.75 0 .984.424 1.625.984 2.304l.214.253c.223.264.47.556.677.893.284.464.425.93.425 1.55v.75h3.4v-.75c0-.62.14-1.086.425-1.55.207-.337.454-.629.677-.893l.214-.253c.56-.679.984-1.32.984-2.304 0-2.06-1.637-3.75-4-3.75zM6 12.5a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-.5H6v.5z"/></svg>';
      label = 'Tip';
    } else if (typeUpper === 'IMPORTANT') {
      iconSvg = '<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8zm8-6.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM8 4.75a.75.75 0 0 0-.75.75v3.5a.75.75 0 0 0 1.5 0V5.5A.75.75 0 0 0 8 4.75zm0 7.25a1 1 0 1 0 0-2 1 1 0 0 0 0 2z"/></svg>';
      label = 'Important';
    } else if (typeUpper === 'WARNING' || typeUpper === 'CAUTION') {
      iconSvg = '<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M6.457 1.047c.659-1.234 2.427-1.234 3.086 0l6.082 11.378A1.75 1.75 0 0 1 14.082 15H1.918a1.75 1.75 0 0 1-1.543-2.575L6.457 1.047zM8 5a.75.75 0 0 0-.75.75v3.5a.75.75 0 0 0 1.5 0v-3.5A.75.75 0 0 0 8 5zm0 7a1 1 0 1 0 0-2 1 1 0 0 0 0 2z"/></svg>';
      label = typeUpper === 'WARNING' ? 'Warning' : 'Caution';
    }

    return `<div class="gfm-alert gfm-alert-${typeLower} my-3 p-3 rounded-3"><div class="gfm-alert-header d-flex align-items-center gap-2 mb-2 font-monospace small fw-bold">${iconSvg}<span>${label}</span></div><div class="gfm-alert-body">${content}</div></div>`;
  });
}

/**
 * Renders Markdown to sanitized HTML. Safe to pass to `set:html` / `innerHTML`.
 * Untrusted HTML is sanitized first so trusted alert icons added afterwards remain intact.
 */
export function renderMarkdownSafe(markdown: string | null | undefined): string {
  if (!markdown) return '';
  const html = marked.parse(markdown, { gfm: true, breaks: true }) as string;
  const sanitized = sanitizeHtml(html);
  return transformGfmAlerts(sanitized);
}

export { escapeHtml } from './text';
