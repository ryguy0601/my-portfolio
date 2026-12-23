import type { APIRoute } from 'astro';
import fs from 'node:fs';
import path from 'node:path';
import { supabase } from '../../../../utils/supabase';
import { GitHubProjectsService } from '../../../../services/githubProjectsService';

// GitHub Pages is a static host: this endpoint cannot run there, so it must not
// be prerendered (it needs no output) — and must not be server-rendered either
// (no adapter in that build). Returning no paths skips it entirely.
// The Vercel deployment keeps it on-demand.
export const prerender = false;

const SAFE_SEGMENT_RE = /^[a-zA-Z0-9._-]+$/;
const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

const MIME_MAP: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.avif': 'image/avif',
};

/** Rejects path segments that could traverse out of an allowed root. */
function isSafeSegment(segment: string): boolean {
  if (!segment) return false;
  if (segment === '.' || segment === '..') return false;
  return SAFE_SEGMENT_RE.test(segment);
}

/** True only when `target` is the root itself or lives underneath it (realpath-verified). */
function isWithinRoot(target: string, root: string): boolean {
  try {
    const normalizedRoot = fs.realpathSync(path.resolve(root));
    const normalizedTarget = fs.realpathSync(path.resolve(target));
    return (
      normalizedTarget === normalizedRoot ||
      normalizedTarget.startsWith(normalizedRoot + path.sep)
    );
  } catch {
    return false;
  }
}

async function readImageBufferCapped(res: Response, maxBytes: number): Promise<Buffer | null> {
  const declared = Number(res.headers.get('content-length') || 0);
  if (declared && declared > maxBytes) return null;
  const reader = res.body?.getReader();
  if (!reader) {
    const ab = await res.arrayBuffer();
    return ab.byteLength <= maxBytes ? Buffer.from(ab) : null;
  }
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel().catch(() => {});
      return null;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks.map((c) => Buffer.from(c)));
}

export const GET: APIRoute = async ({ params }) => {
  const repo = params.repo;
  const filename = params.filename;

  if (!repo || !filename || !isSafeSegment(repo) || !isSafeSegment(filename)) {
    return new Response('Not found', { status: 404 });
  }

  // Extension allowlist: never serve non-image files even from an allowed root.
  const ext = path.extname(filename).toLowerCase();
  const contentType = MIME_MAP[ext];
  if (!contentType) {
    return new Response('Not found', { status: 404 });
  }

  // Allowed roots: the local demoPics/ folder inside this project, plus the
  // sibling project directory's demoPics/ folder only in local development.
  const allowedRoots = [path.resolve(process.cwd(), 'demoPics')];
  if (!import.meta.env.PROD) {
    allowedRoots.unshift(path.resolve(process.cwd(), '..', repo, 'demoPics'));
  }

  for (const root of allowedRoots) {
    const candidate = path.resolve(root, filename);
    if (!fs.existsSync(candidate) || !isWithinRoot(candidate, root)) continue;

    try {
      const stat = fs.statSync(candidate);
      if (stat.isFile() && stat.size <= MAX_IMAGE_BYTES) {
        const fileBuffer = fs.readFileSync(candidate);
        return new Response(fileBuffer, {
          status: 200,
          headers: {
            'Content-Type': contentType,
            'Cache-Control': 'public, max-age=3600',
            ...(contentType === 'image/svg+xml' ? { 'Content-Security-Policy': 'sandbox' } : {}),
          },
        });
      }
    } catch {
      // Missing file — keep looking at the next candidate.
    }
  }

  // Resolve owner from GitHub config (supports custom collaborated repos).
  let owner = 'ryguy0601';
  let repoName = repo;
  try {
    const cfg = await GitHubProjectsService.getConfig(supabase);
    owner = isSafeSegment(cfg.username) ? cfg.username : 'ryguy0601';
    const customMatch = (cfg.customRepos || []).find((entry) => {
      const parts = entry.split('/');
      return parts.length === 2 && parts[1].toLowerCase() === repo.toLowerCase();
    });
    if (customMatch) {
      const [cOwner, cRepo] = customMatch.split('/');
      if (isSafeSegment(cOwner) && isSafeSegment(cRepo)) {
        owner = cOwner;
        repoName = cRepo;
      }
    }
  } catch {
    // Fall back to default owner
  }

  // Fallback for production / serverless environments where local files are not on disk:
  // Fetch directly from the repository's demoPics on GitHub (main or master branch)
  const branches = ['main', 'master'];
  for (const branch of branches) {
    try {
      const remoteUrl = `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repoName)}/${branch}/demoPics/${encodeURIComponent(filename)}`;
      const remoteRes = await fetch(remoteUrl, { signal: AbortSignal.timeout(5000) });
      if (remoteRes.ok) {
        const buffer = await readImageBufferCapped(remoteRes, MAX_IMAGE_BYTES);
        if (!buffer) {
          return new Response('Image too large', { status: 413 });
        }
        return new Response(new Uint8Array(buffer), {
          status: 200,
          headers: {
            'Content-Type': contentType,
            'Cache-Control': 'public, max-age=86400, s-maxage=86400',
            'Vercel-CDN-Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
            ...(contentType === 'image/svg+xml' ? { 'Content-Security-Policy': 'sandbox' } : {}),
          },
        });
      }
    } catch {
      // Continue to next branch
    }
  }

  return new Response('Image not found', { status: 404 });
};
