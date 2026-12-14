/**
 * YouTube import controller — preview + bulk-create lessons from a
 * YouTube video or playlist (docs/Math.md §11, §4; docs/LMS_ARCHITECTURE_DATA_YOUTUBE.md §5.4).
 *
 * Security / integrity rules:
 *  - Both endpoints sit behind `protect + instructorOrAdmin` AND a
 *    per-course ownership check (404 for non-owners — same id-space
 *    enumeration defense as the lesson controller).
 *  - Input URLs/IDs are parsed through `parseYouTubeInput`, which only
 *    accepts canonical YouTube hosts and strict ID shapes. Arbitrary
 *    iframe HTML or foreign URLs never reach the YouTube Data API.
 *  - `YOUTUBE_API_KEY` stays server-side (config/env.js). Without it,
 *    playlist metadata fetches are refused with a clear 400; single
 *    videos still import via oEmbed (title only, duration 0).
 *  - Imported lessons are plain `type:'video'` rows with
 *    `videoProvider:'youtube'` and the structured `youtube*` snapshot
 *    fields populated. We never download, proxy, or re-host content.
 *  - `videoUrl` is derived server-side from the validated videoId —
 *    the client cannot inject arbitrary URLs through the items array.
 */

import env from '../config/env.js';
import { Course } from '../models/Course.model.js';
import { Lesson } from '../models/Lesson.model.js';
import { Section } from '../models/Section.model.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  YouTubeParseError,
  fetchPlaylistItems,
  fetchVideoDurations,
  fetchVideoOEmbed,
  parseYouTubeInput,
  youtubeWatchUrl,
} from '../utils/youtube.js';

const MAX_IMPORT_ITEMS = 200;

const isAdmin = (user) => user?.role === 'admin';
const isOwner = (course, user) =>
  course?.instructor && user?._id && course.instructor.equals(user._id);

const findOwnedCourseOr404 = async (id, user) => {
  const course = await Course.findById(id);
  if (!course || (!isOwner(course, user) && !isAdmin(user))) {
    throw ApiError.notFound('Course not found.');
  }
  return course;
};

const parseOr400 = (input) => {
  try {
    return parseYouTubeInput(input);
  } catch (err) {
    if (err instanceof YouTubeParseError) throw ApiError.badRequest(err.message);
    throw err;
  }
};

/**
 * Resolve a YouTube URL/ID into a normalized item list WITHOUT touching
 * the database. Shared by preview and import so both paths validate and
 * fetch identically.
 */
const resolveYouTubeItems = async (input) => {
  const parsed = parseOr400(input);

  if (parsed.kind === 'video') {
    const [meta, durations] = await Promise.all([
      fetchVideoOEmbed(parsed.id),
      env.YOUTUBE_API_KEY
        ? fetchVideoDurations([parsed.id], env.YOUTUBE_API_KEY)
        : Promise.resolve(new Map()),
    ]);
    return {
      kind: 'video',
      playlistId: null,
      items: [
        {
          videoId: parsed.id,
          title: meta?.title ?? `YouTube video ${parsed.id}`,
          playlistItemId: undefined,
          duration: durations.get(parsed.id) ?? 0,
        },
      ],
    };
  }

  // Playlist path requires the Data API key.
  if (!env.YOUTUBE_API_KEY) {
    throw ApiError.badRequest(
      'Nhập playlist YouTube cần YOUTUBE_API_KEY được cấu hình trên server. ' +
        'Video đơn lẻ vẫn hoạt động không cần API key.',
    );
  }

  const items = await fetchPlaylistItems(parsed.id, env.YOUTUBE_API_KEY, {
    maxItems: MAX_IMPORT_ITEMS,
  });
  if (items.length === 0) {
    throw ApiError.notFound('Playlist trống hoặc không tồn tại / không công khai.');
  }
  const durations = await fetchVideoDurations(
    items.map((i) => i.videoId),
    env.YOUTUBE_API_KEY,
  );
  return {
    kind: 'playlist',
    playlistId: parsed.id,
    items: items.map((i) => ({
      ...i,
      duration: durations.get(i.videoId) ?? 0,
    })),
  };
};

/** Sanitize a client-supplied preview item into a safe lesson payload. */
const toLessonDraft = (item, index, playlistId, isFreePreview) => {
  const title =
    typeof item?.title === 'string' && item.title.trim().length >= 3
      ? item.title.trim().slice(0, 120)
      : `Bài học ${index + 1}`;
  return {
    title,
    type: 'video',
    videoProvider: 'youtube',
    videoUrl: youtubeWatchUrl(item.videoId),
    youtubeVideoId: item.videoId,
    youtubePlaylistId: playlistId ?? item.playlistId ?? '',
    youtubePlaylistItemId: item.playlistItemId ?? '',
    duration: Number.isFinite(item.duration) ? Math.max(0, Math.round(item.duration)) : 0,
    isFreePreview: Boolean(isFreePreview),
  };
};

/**
 * POST /api/courses/:id/youtube/preview
 * Body: { url }
 * Returns the resolved item list (titles, ids, durations) so the
 * instructor can review before importing. No DB writes.
 */
export const previewYouTubeImport = asyncHandler(async (req, res) => {
  await findOwnedCourseOr404(req.params.id, req.user);
  const resolved = await resolveYouTubeItems(req.body.url);

  res.json({
    success: true,
    kind: resolved.kind,
    playlistId: resolved.playlistId,
    items: resolved.items,
    itemCount: resolved.items.length,
  });
});

/**
 * POST /api/courses/:id/youtube/import
 * Body: { url } OR { items: [...], playlistId? }, plus sectionId and
 * optional isFreePreview. Creates lessons appended after the section's
 * current max order. `url` re-resolves server-side (authoritative);
 * `items` accepts the preview payload verbatim.
 */
export const importYouTubeContent = asyncHandler(async (req, res) => {
  const course = await findOwnedCourseOr404(req.params.id, req.user);

  const section = await Section.findOne({ _id: req.body.sectionId, courseId: course._id });
  if (!section) throw ApiError.notFound('Section not found.');

  let resolved;
  if (typeof req.body.url === 'string' && req.body.url.trim()) {
    resolved = await resolveYouTubeItems(req.body.url);
  } else if (Array.isArray(req.body.items) && req.body.items.length > 0) {
    // Deduplicate by videoId — playlistItems can repeat entries.
    const seen = new Set();
    const items = req.body.items
      .filter((i) => i && typeof i.videoId === 'string')
      .filter((i) => (seen.has(i.videoId) ? false : (seen.add(i.videoId), true)))
      .slice(0, MAX_IMPORT_ITEMS);
    if (items.length === 0) {
      throw ApiError.badRequest('items must contain at least one valid videoId.');
    }
    const playlistId =
      typeof req.body.playlistId === 'string' && req.body.playlistId.trim()
        ? req.body.playlistId.trim().slice(0, 100)
        : null;
    resolved = {
      kind: 'playlist',
      playlistId: playlistId ?? items[0].playlistId ?? null,
      items,
    };
  } else {
    throw ApiError.badRequest('Provide either a YouTube url or a non-empty items array.');
  }

  const last = await Lesson.findOne({ sectionId: section._id })
    .sort({ order: -1 })
    .select('order')
    .lean();
  let order = (last?.order ?? -1) + 1;

  const created = [];
  for (const item of resolved.items) {
    const lesson = await Lesson.create({
      ...toLessonDraft(item, order, resolved.playlistId, req.body.isFreePreview),
      sectionId: section._id,
      courseId: course._id,
      order: order++,
    });
    created.push(lesson);
  }

  res.status(201).json({
    success: true,
    kind: resolved.kind,
    playlistId: resolved.playlistId,
    sectionId: section._id,
    createdCount: created.length,
    lessons: created,
  });
});

/**
 * POST /api/courses/:id/youtube/sync
 * Body: { url, sectionId?, appendNew? }
 *
 * Re-resolves a YouTube playlist (or single video) server-side and
 * reconciles it against lessons already imported from that source:
 *  - matched lessons get title/duration/playlistItemId refreshed and
 *    `sourceRevision` bumped only when something actually changed;
 *  - playlist videos with no lesson yet are appended to `sectionId`
 *    when `appendNew` is true;
 *  - lessons whose video left the playlist are NOT deleted (progress
 *    and quiz references must survive) — they are only counted in
 *    `missingFromPlaylist` for the teacher to review.
 */
export const syncYouTubeContent = asyncHandler(async (req, res) => {
  const course = await findOwnedCourseOr404(req.params.id, req.user);
  const resolved = await resolveYouTubeItems(req.body.url);
  const playlistId = resolved.playlistId ?? resolved.items[0]?.playlistId ?? '';

  const scope = playlistId
    ? { courseId: course._id, youtubePlaylistId: playlistId }
    : {
        courseId: course._id,
        youtubeVideoId: resolved.items[0]?.videoId,
      };
  const existing = await Lesson.find(scope)
    .select('youtubeVideoId title duration youtubePlaylistItemId sourceRevision')
    .lean();
  const byVideo = new Map(existing.map((l) => [l.youtubeVideoId, l]));

  let updated = 0;
  let unchanged = 0;
  const pendingAdd = [];

  for (const item of resolved.items) {
    const lesson = byVideo.get(item.videoId);
    const draft = toLessonDraft(item, 0, playlistId, false);
    if (!lesson) {
      pendingAdd.push(draft);
      continue;
    }
    const changed =
      lesson.title !== draft.title ||
      lesson.duration !== draft.duration ||
      (lesson.youtubePlaylistItemId ?? '') !==
        (draft.youtubePlaylistItemId ?? '');
    if (!changed) {
      unchanged += 1;
      continue;
    }
    await Lesson.updateOne(
      { _id: lesson._id },
      {
        $set: {
          title: draft.title,
          duration: draft.duration,
          youtubePlaylistItemId: draft.youtubePlaylistItemId,
          sourceRevision: (lesson.sourceRevision ?? 0) + 1,
        },
      },
    );
    updated += 1;
  }

  let added = 0;
  if (pendingAdd.length && req.body.appendNew && req.body.sectionId) {
    const section = await Section.findOne({
      _id: req.body.sectionId,
      courseId: course._id,
    });
    if (!section) throw ApiError.notFound('Section not found.');
    const last = await Lesson.findOne({ sectionId: section._id })
      .sort({ order: -1 })
      .select('order')
      .lean();
    let order = (last?.order ?? -1) + 1;
    for (const draft of pendingAdd.slice(0, MAX_IMPORT_ITEMS)) {
      await Lesson.create({
        ...draft,
        sectionId: section._id,
        courseId: course._id,
        order: order++,
      });
      added += 1;
    }
  }

  const remoteIds = new Set(resolved.items.map((i) => i.videoId));
  const missingFromPlaylist = existing.filter(
    (l) => !remoteIds.has(l.youtubeVideoId),
  ).length;

  res.json({
    success: true,
    kind: resolved.kind,
    playlistId: playlistId || null,
    updated,
    unchanged,
    added,
    pendingNew: pendingAdd.length - added,
    missingFromPlaylist,
  });
});

export default {
  previewYouTubeImport,
  importYouTubeContent,
  syncYouTubeContent,
};
