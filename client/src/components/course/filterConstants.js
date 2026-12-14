/**
 * Catalog filter constants.
 *
 * The single source of truth for the catalog UI: category labels,
 * level pills, price bounds, duration buckets and the sort dropdown.
 * Mirrored values (category and level enum keys) MUST stay in sync
 * with the server's `COURSE_CATEGORIES` / `COURSE_LEVELS` enums in
 * `server/models/Course.model.js`.
 *
 * Centralising these lists here means the sidebar, the active-filter
 * chips, the URL serialiser and the empty-state helpers all share the
 * same vocabulary — no string drift between modules.
 */

export const CATEGORIES = Object.freeze([
  { id: 'programming', label: 'Lập trình', icon: 'Code2' },
  { id: 'design', label: 'Thiết kế', icon: 'Palette' },
  { id: 'business', label: 'Kinh doanh', icon: 'Briefcase' },
  { id: 'marketing', label: 'Tiếp thị', icon: 'Megaphone' },
  { id: 'data-science', label: 'Khoa học dữ liệu', icon: 'LineChart' },
  { id: 'language', label: 'Ngôn ngữ', icon: 'Languages' },
  { id: 'other', label: 'Khác', icon: 'Sparkles' },
]);

export const LEVELS = Object.freeze([
  { id: 'beginner', label: 'Cơ bản' },
  { id: 'intermediate', label: 'Trung cấp' },
  { id: 'advanced', label: 'Nâng cao' },
]);

export const PRICE_LIMITS = Object.freeze({ min: 0, max: 200 });

export const DURATION_BUCKETS = Object.freeze([
  { id: 'short', label: 'Dưới 2 giờ', min: 0, max: 119 },
  { id: 'medium', label: '2 – 6 giờ', min: 120, max: 360 },
  { id: 'long', label: 'Trên 6 giờ', min: 361, max: null },
]);

export const SORT_OPTIONS = Object.freeze([
  { value: 'popular', label: 'Phổ biến nhất' },
  { value: 'newest', label: 'Mới nhất' },
  { value: 'price-asc', label: 'Giá: thấp đến cao' },
  { value: 'price-desc', label: 'Giá: cao đến thấp' },
]);

export const DEFAULT_SORT = 'popular';
export const DEFAULT_PRICE_MODE = 'all';

export const CATEGORY_LABELS = Object.freeze(
  Object.fromEntries(CATEGORIES.map((category) => [category.id, category.label])),
);

export const LEVEL_LABELS = Object.freeze(
  Object.fromEntries(LEVELS.map((level) => [level.id, level.label])),
);

export const DURATION_LABELS = Object.freeze(
  Object.fromEntries(DURATION_BUCKETS.map((bucket) => [bucket.id, bucket.label])),
);

export const findDurationBucket = (id) =>
  DURATION_BUCKETS.find((bucket) => bucket.id === id) ?? null;
