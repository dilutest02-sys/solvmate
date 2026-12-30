/** Pure HTTPS video URL embed parser. Zero React Native / server imports. */

export type VideoEmbedResult =
  | { kind: 'iframe'; embedUrl: string }
  | { kind: 'direct_video'; src: string }
  | { kind: 'external_link'; url: string }
  | { kind: 'invalid' };

const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{6,20}$/;
const VIMEO_ID_PATTERN = /^\d{5,15}$/;
const DIRECT_VIDEO_EXT_PATTERN = /\.(mp4|webm)(?:[?#].*)?$/i;

function extractYouTubeId(url: URL): string | null {
  const host = url.hostname.toLowerCase();
  if (host === 'youtu.be') {
    const id = url.pathname.replace(/^\/+/, '').split('/')[0] ?? '';
    return YOUTUBE_ID_PATTERN.test(id) ? id : null;
  }
  if (host === 'youtube.com' || host === 'www.youtube.com' || host === 'm.youtube.com') {
    if (url.pathname === '/watch') {
      const id = url.searchParams.get('v') ?? '';
      return YOUTUBE_ID_PATTERN.test(id) ? id : null;
    }
    const shortsMatch = /^\/(?:shorts|embed)\/([^/?#]+)/.exec(url.pathname);
    if (shortsMatch && YOUTUBE_ID_PATTERN.test(shortsMatch[1])) {
      return shortsMatch[1];
    }
  }
  return null;
}

function extractVimeoId(url: URL): string | null {
  const host = url.hostname.toLowerCase();
  if (host === 'vimeo.com' || host === 'www.vimeo.com') {
    const match = /^\/(\d+)(?:\/|$)/.exec(url.pathname);
    if (match && VIMEO_ID_PATTERN.test(match[1])) return match[1];
  }
  if (host === 'player.vimeo.com') {
    const match = /^\/video\/(\d+)(?:\/|$)/.exec(url.pathname);
    if (match && VIMEO_ID_PATTERN.test(match[1])) return match[1];
  }
  return null;
}

export function parseVideoEmbed(rawUrl: string): VideoEmbedResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) return { kind: 'invalid' };

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { kind: 'invalid' };
  }

  if (parsed.protocol !== 'https:' || !parsed.hostname) {
    return { kind: 'invalid' };
  }

  const youtubeId = extractYouTubeId(parsed);
  if (youtubeId) {
    return {
      kind: 'iframe',
      embedUrl: `https://www.youtube-nocookie.com/embed/${youtubeId}`,
    };
  }

  const vimeoId = extractVimeoId(parsed);
  if (vimeoId) {
    return {
      kind: 'iframe',
      embedUrl: `https://player.vimeo.com/video/${vimeoId}`,
    };
  }

  if (DIRECT_VIDEO_EXT_PATTERN.test(parsed.pathname)) {
    return { kind: 'direct_video', src: trimmed };
  }

  return { kind: 'external_link', url: trimmed };
}
