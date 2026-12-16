/**
 * `YouTubeImportModal` — bulk-import YouTube videos/playlists as lessons.
 *
 * Flow (docs/Math.md §11):
 *   1. Instructor pastes a YouTube video/playlist URL.
 *   2. `previewYouTubeImport` resolves titles + durations server-side.
 *   3. Instructor picks a target section and confirms.
 *   4. `importYouTubeContent` bulk-creates `type:'video'` lessons with
 *      `videoProvider:'youtube'` and the structured youtube* snapshot.
 *
 * The component never talks to YouTube directly — all metadata flows
 * through the API so `YOUTUBE_API_KEY` stays server-side.
 */

import { useEffect, useMemo, useState } from 'react';

import {
  Alert,
  Button,
  FormField,
  Icon,
  Input,
  Modal,
  Select,
  Spinner,
  toast,
} from '../ui/index.js';
import {
  importYouTubeContent,
  previewYouTubeImport,
  syncYouTubeContent,
} from '../../services/course.service.js';
import { createSection } from '../../services/lesson.service.js';

const formatRuntime = (seconds) => {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  if (total === 0) return '0m';
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  if (hours > 0) {
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }
  return `${minutes}m`;
};

export function YouTubeImportModal({ open, courseId, sections, onClose, onImported }) {
  const [url, setUrl] = useState('');
  const [preview, setPreview] = useState(null); // { kind, playlistId, items }
  const [selected, setSelected] = useState(() => new Set());
  const [sectionId, setSectionId] = useState('');
  const [extraSections, setExtraSections] = useState([]);
  const [creatingSection, setCreatingSection] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Sections created from inside this modal (empty-course flow) are
  // merged with the parent's list so the picker works immediately.
  const allSections = useMemo(
    () => [...(sections ?? []), ...extraSections],
    [sections, extraSections],
  );

  useEffect(() => {
    if (!open) return;
    setUrl('');
    setPreview(null);
    setSelected(new Set());
    setSectionId(sections[0]?._id ?? '');
    setExtraSections([]);
    setCreatingSection(false);
    setBusy(false);
    setError('');
  }, [open, sections]);

  const totalSelectedDuration = useMemo(
    () =>
      (preview?.items ?? [])
        .filter((item) => selected.has(item.videoId))
        .reduce((sum, item) => sum + (Number(item.duration) || 0), 0),
    [preview, selected],
  );

  const handlePreview = async () => {
    if (!url.trim()) return;
    setBusy(true);
    setError('');
    try {
      const data = await previewYouTubeImport(courseId, url.trim());
      setPreview(data);
      setSelected(new Set((data.items ?? []).map((i) => i.videoId)));
    } catch (err) {
      setPreview(null);
      setError(
        err?.response?.data?.message ??
          'Không thể đọc liên kết YouTube này. Kiểm tra lại URL.',
      );
    } finally {
      setBusy(false);
    }
  };

  const toggleItem = (videoId) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(videoId)) next.delete(videoId);
      else next.add(videoId);
      return next;
    });
  };

  const handleCreateSection = async () => {
    setCreatingSection(true);
    setError('');
    try {
      const res = await createSection(courseId, { title: 'Chương 1' });
      const created = res?.section ?? res?.data ?? res;
      if (created?._id) {
        setExtraSections((prev) => [...prev, { _id: created._id, title: created.title, lessons: [] }]);
        setSectionId(String(created._id));
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ??
          err?.message ??
          'Không thể tạo chương. Vui lòng thử lại.',
      );
    } finally {
      setCreatingSection(false);
    }
  };

  const handleSync = async () => {
    if (!preview || !sectionId) return;
    setBusy(true);
    setError('');
    try {
      const result = await syncYouTubeContent(courseId, {
        url: url.trim(),
        sectionId,
        appendNew: true,
      });
      toast.success(
        `Đã đồng bộ: ${result.updated ?? 0} cập nhật, ${result.added ?? 0} bài mới, ${result.missingFromPlaylist ?? 0} không còn trong playlist.`,
      );
      onImported?.();
      onClose();
    } catch (err) {
      setError(
        err?.response?.data?.message ??
          'Không thể đồng bộ playlist. Vui lòng thử lại.',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleImport = async () => {
    if (!preview || selected.size === 0 || !sectionId) return;
    setBusy(true);
    setError('');
    try {
      const items = preview.items.filter((i) => selected.has(i.videoId));
      const result = await importYouTubeContent(courseId, {
        items,
        playlistId: preview.playlistId ?? undefined,
        sectionId,
      });
      toast.success(`Đã nhập ${result.createdCount ?? items.length} bài học.`);
      onImported?.();
      onClose();
    } catch (err) {
      setError(
        err?.response?.data?.message ??
          'Không thể nhập nội dung YouTube. Vui lòng thử lại.',
      );
    } finally {
      setBusy(false);
    }
  };

  const footer = (
    <div className="flex items-center justify-end gap-2">
      <Button variant="ghost" onClick={onClose} disabled={busy}>
        Hủy
      </Button>
      {preview ? (
        <>
          {preview.kind === 'playlist' && (
            <Button
              variant="outline"
              onClick={handleSync}
              disabled={busy || !sectionId}
              leftIcon={busy ? <Spinner size="sm" /> : <Icon name="RefreshCw" size={14} />}
            >
              Đồng bộ playlist
            </Button>
          )}
          <Button
            onClick={handleImport}
            disabled={busy || selected.size === 0 || !sectionId}
            leftIcon={busy ? <Spinner size="sm" /> : <Icon name="Download" size={14} />}
          >
            Nhập {selected.size} bài học
          </Button>
        </>
      ) : (
        <Button
          onClick={handlePreview}
          disabled={busy || !url.trim()}
          leftIcon={busy ? <Spinner size="sm" /> : <Icon name="Search" size={14} />}
        >
          Xem trước
        </Button>
      )}
    </div>
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Nhập nội dung YouTube"
      description="Dán liên kết video hoặc playlist YouTube để tạo bài học hàng loạt."
      size="lg"
      footer={footer}
    >
      <div className="space-y-4">
        <FormField
          label="Liên kết YouTube"
          helper="Chấp nhận liên kết video, Shorts, hoặc playlist (list=...)."
        >
          {(props) => (
            <Input
              {...props}
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  handlePreview();
                }
              }}
              placeholder="https://www.youtube.com/playlist?list=..."
              inputMode="url"
              leadingIcon={<Icon name="Youtube" size={14} />}
              disabled={busy}
            />
          )}
        </FormField>

        {error && (
          <Alert variant="danger" title="Lỗi">
            {error}
          </Alert>
        )}

        {preview && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-text-muted">
                {preview.kind === 'playlist' ? 'Playlist' : 'Video đơn'} ·{' '}
                {preview.items.length} mục · đã chọn {selected.size} ·{' '}
                {formatRuntime(totalSelectedDuration)}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelected(new Set(preview.items.map((i) => i.videoId)))}
                >
                  Chọn tất cả
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelected(new Set())}
                >
                  Bỏ chọn
                </Button>
              </div>
            </div>

            <FormField
              label="Chương đích"
              helper={
                allSections.length === 0
                  ? 'Khóa học chưa có chương nào — tạo một chương để chứa các bài học nhập về.'
                  : undefined
              }
            >
              {(props) => (
                <div className="flex items-center gap-2">
                  <div className="flex-1">
                    <Select
                      {...props}
                      value={sectionId}
                      onChange={(event) => setSectionId(event.target.value)}
                      options={allSections.map((section) => ({
                        value: section._id,
                        label: section.title,
                      }))}
                      disabled={allSections.length === 0}
                    />
                  </div>
                  {allSections.length === 0 && (
                    <Button
                      variant="secondary"
                      size="md"
                      onClick={handleCreateSection}
                      loading={creatingSection}
                      leftIcon={!creatingSection && <Icon name="Plus" size={16} />}
                    >
                      Tạo chương
                    </Button>
                  )}
                </div>
              )}
            </FormField>

            <ul className="max-h-72 space-y-1 overflow-y-auto rounded-lg border border-border">
              {preview.items.map((item) => {
                const checked = selected.has(item.videoId);
                return (
                  <li key={item.videoId}>
                    <label
                      className="flex cursor-pointer items-start gap-3 px-3 py-2 hover:bg-bg-subtle"
                      aria-label={item.title}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleItem(item.videoId)}
                        className="mt-1 accent-primary"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm text-text">
                          {item.title}
                        </span>
                        <span className="block text-xs text-text-muted tabular-nums">
                          {item.videoId}
                          {item.duration > 0 ? ` · ${formatRuntime(item.duration)}` : ''}
                        </span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </Modal>
  );
}

export default YouTubeImportModal;
