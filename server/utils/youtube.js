/**
 * YouTube helpers — URL/ID parsing and Data API v3 metadata retrieval.
 *
 * Security rules (docs/Math.md §4, docs/LMS_ARCHITECTURE_DATA_YOUTUBE.md):
 *  - Accept ONLY canonical YouTube hosts (youtube.com, www.youtube.com,
 *    m.youtube.com, music.youtube.com, youtu.be). Never accept arbitrary
 *    iframe HTML or embed URLs.
 *  - IDs are strictly validated (`video`: 11 chars, `playlist`: PL…/UU…/
 *    RD…/OLAK5uy_… forms) before any API call or DB write.
 *  - `YOUTUBE_API_KEY` stays server-side only (see config/env.js).
 *  - We never download/proxy/re-host video content.
 */

const VIDEO_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;
const PLAYLIST_ID_REGEX = /^(?:PL|UU|RD|OLAK5uy_|FL|TL)[A-Za-z0-9_-]{10,60}$/;

const CANONICAL_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtu.be',
]);

export class YouTubeParseError extends Error {
  constructor(message) {
    super(message);
    this.name = 'YouTubeParseError';
  }
}

/**
 * Parse a user-supplied string into { kind: 'video'|'playlist', id }.
 * Accepts watch URLs, youtu.be short links, /playlist?list=…, /shorts/…
 * and bare IDs. Throws YouTubeParseError on anything else.
 */
export function parseYouTubeInput(input) {
  if (typeof input !== 'string') throw new YouTubeParseError('Input must be a string.');
  const raw = input.trim();
  if (!raw) throw new YouTubeParseError('Empty YouTube URL or ID.');

  // Bare IDs (no URL structure).
  if (VIDEO_ID_REGEX.test(raw)) return { kind: 'video', id: raw };
  if (PLAYLIST_ID_REGEX.test(raw)) return { kind: 'playlist', id: raw };

  let url;
  try {
    url = new URL(raw.startsWith('http') ? raw : `https://${raw}`);
  } catch {
    throw new YouTubeParseError('Không phải URL YouTube hợp lệ.');
  }

  if (!CANONICAL_HOSTS.has(url.hostname.toLowerCase())) {
    throw new YouTubeParseError('Chỉ chấp nhận liên kết từ youtube.com hoặc youtu.be.');
  }

  const host = url.hostname.toLowerCase();

  if (host === 'youtu.be') {
    const id = url.pathname.slice(1).split('/')[0];
    if (VIDEO_ID_REGEX.test(id)) return { kind: 'video', id };
    throw new YouTubeParseError('Không tìm thấy ID video trong liên kết rút gọn.');
  }

  const listId = url.searchParams.get('list');
  const v = url.searchParams.get('v');
  const shortsMatch = url.pathname.match(/^\/(?:shorts|live|embed)\/([A-Za-z0-9_-]{11})/);

  if (listId) {
    if (!PLAYLIST_ID_REGEX.test(listId)) {
      throw new YouTubeParseError('ID playlist không hợp lệ.');
    }
    // A watch URL can carry both v and list; playlist import treats it as playlist.
    return { kind: 'playlist', id: listId, videoId: v && VIDEO_ID_REGEX.test(v) ? v : undefined };
  }
  if (v && VIDEO_ID_REGEX.test(v)) return { kind: 'video', id: v };
  if (shortsMatch) return { kind: 'video', id: shortsMatch[1] };

  throw new YouTubeParseError('Không nhận diện được video hoặc playlist YouTube.');
}

export function youtubeWatchUrl(videoId) {
  return `https://www.youtube.com/watch?v=${videoId}`;
}

const API_BASE = 'https://www.googleapis.com/youtube/v3';

async function ytFetch(path, params, apiKey) {
  const qs = new URLSearchParams({ ...params, key: apiKey });
  const res = await fetch(`${API_BASE}${path}?${qs.toString()}`);
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`YouTube API ${res.status}: ${body.slice(0, 200)}`);
  }
  return res.json();
}

/**
 * Fetch playlist items (video ids + titles + order). Requires
 * YOUTUBE_API_KEY. Paginates up to `maxItems` (hard cap 200 — a course
 * section should never need more in one import).
 */
export async function fetchPlaylistItems(playlistId, apiKey, { maxItems = 100 } = {}) {
  const items = [];
  let pageToken;
  do {
    const data = await ytFetch('/playlistItems', {
      part: 'snippet,contentDetails',
      playlistId,
      maxResults: '50',
      ...(pageToken ? { pageToken } : {}),
    }, apiKey);
    for (const it of data.items ?? []) {
      const videoId = it?.contentDetails?.videoId;
      const title = it?.snippet?.title;
      const playlistItemId = it?.id;
      if (videoId && VIDEO_ID_REGEX.test(videoId)) {
        items.push({ videoId, title: title ?? videoId, playlistItemId });
      }
      if (items.length >= maxItems) break;
    }
    pageToken = data.nextPageToken;
  } while (pageToken && items.length < maxItems);
  return items.slice(0, maxItems);
}

/**
 * Fetch durations (seconds) for a list of video ids via videos.list —
 * contentDetails.duration is ISO-8601 (PT#H#M#S). Best-effort: failures
 * return an empty map so import still succeeds with duration 0.
 */
export async function fetchVideoDurations(videoIds, apiKey) {
  const map = new Map();
  if (!videoIds.length) return map;
  try {
    const data = await ytFetch('/videos', {
      part: 'contentDetails',
      id: videoIds.join(','),
      maxResults: '50',
    }, apiKey);
    for (const v of data.items ?? []) {
      const seconds = parseIso8601Duration(v?.contentDetails?.duration);
      if (seconds != null) map.set(v.id, seconds);
    }
  } catch {
    // Best-effort — durations are metadata, not correctness.
  }
  return map;
}

/** Parse ISO-8601 duration like PT1H2M3S → seconds. */
export function parseIso8601Duration(iso) {
  if (typeof iso !== 'string') return null;
  const m = iso.match(/^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!m) return null;
  const [, d = 0, h = 0, min = 0, s = 0] = m;
  return Number(d) * 86400 + Number(h) * 3600 + Number(min) * 60 + Number(s);
}

/**
 * Single-video metadata without an API key, via the public oEmbed
 * endpoint (title + author only — no duration).
 */
export async function fetchVideoOEmbed(videoId) {
  const res = await fetch(
    `https://www.youtube.com/oembed?url=${encodeURIComponent(youtubeWatchUrl(videoId))}&format=json`,
  );
  if (!res.ok) return null;
  const data = await res.json().catch(() => null);
  return data ? { title: data.title ?? videoId } : null;
}
