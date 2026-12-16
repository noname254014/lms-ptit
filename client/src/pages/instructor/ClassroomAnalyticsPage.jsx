/**
 * Classroom analytics — teacher dashboard (docs/Math.md §8).
 * Explainable v1: every status shows its rule, sample size and caveats.
 * Nothing here auto-fails or changes grades.
 */
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { Seo } from '../../components/seo/index.js';
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  Icon,
  Skeleton,
  Stat,
} from '../../components/ui/index.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import {
  getClassroom,
  getClassroomAnalyticsOverview,
  getConceptReport,
  getLearnerReport,
} from '../../services/classroom.service.js';
import { ROUTES } from '../../utils/constants.js';

const SUPPORT_LABEL = {
  on_track: { label: 'Đúng tiến độ', variant: 'success' },
  insufficient_evidence: { label: 'Thiếu dữ liệu', variant: 'warning' },
  support_suggested: { label: 'Gợi ý hỗ trợ', variant: 'warning' },
  review_data_quality: { label: 'Kiểm tra dữ liệu', variant: 'danger' },
};

const downloadJson = (filename, payload) => {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};

const fmtSeconds = (s) => {
  if (!Number.isFinite(s) || s <= 0) return '—';
  const m = Math.round(s / 60);
  return m >= 60 ? `${Math.floor(m / 60)}g${m % 60}p` : `${m}p`;
};

export default function ClassroomAnalyticsPage() {
  const { id } = useParams();
  useDocumentTitle('Phân tích lớp học');

  const [classroom, setClassroom] = useState(null);
  const [overview, setOverview] = useState(null);
  const [concepts, setConcepts] = useState([]);
  const [learners, setLearners] = useState([]);
  const [selected, setSelected] = useState(null); // learner report
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [cls, ov, cc] = await Promise.all([
          getClassroom(id),
          getClassroomAnalyticsOverview(id),
          getConceptReport(id),
        ]);
        if (cancelled) return;
        setClassroom(cls.classroom ?? cls);
        setOverview(ov.overview);
        setConcepts(cc.concepts ?? []);
        setLearners(cls.identities ?? cls.classroom?.identities ?? []);
      } catch (err) {
        if (!cancelled) setError(err?.message ?? 'Không tải được dữ liệu.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const openLearner = async (identityId) => {
    setSelected({ loading: true });
    try {
      const report = await getLearnerReport(id, identityId);
      setSelected(report);
    } catch {
      setSelected({ error: true });
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 p-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <Alert variant="danger" title="Lỗi tải phân tích">
          {error}
        </Alert>
      </div>
    );
  }

  const o = overview ?? {};

  return (
    <div className="space-y-6 p-6">
      <Seo title="Phân tích lớp học" />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            to={ROUTES.instructorClassroom(id)}
            className="text-sm text-primary hover:underline"
          >
            ← {classroom?.title ?? 'Lớp học'}
          </Link>
          <h1 className="mt-1 text-2xl font-bold">Phân tích lớp học</h1>
          <p className="mt-1 text-sm text-muted">
            Số liệu suy ra từ bản ghi học tập gốc — không phải điểm số tổng
            hợp. Trạng thái chỉ là gợi ý hỗ trợ, không tự động phạt hay đổi
            điểm.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<Icon name="Download" size={16} />}
          onClick={() =>
            downloadJson(
              `classroom-analytics-${classroom?.title?.replace(/\s+/g, '-').toLowerCase() ?? id}.json`,
              {
                classroom: classroom?.title,
                exportedAt: new Date().toISOString(),
                overview: o,
                concepts,
                learners,
                selectedLearnerReport:
                  selected && !selected.loading && !selected.error
                    ? selected
                    : null,
              },
            )
          }
        >
          Tải JSON
        </Button>
      </div>

      {/* Overview stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Học viên" value={`${o.activated ?? 0}/${o.rosterSize ?? 0}`} hint="đã kích hoạt / sĩ số" />
        <Stat label="Hoạt động 7 ngày" value={o.activeLearners7d ?? 0} hint="học viên có phiên gần đây" />
        <Stat label="Tổng phiên học" value={o.totalSessions ?? 0} hint={`~${fmtSeconds(o.totalActiveSeconds)} ước tính hoạt động`} />
        <Stat label="Điểm quiz TB" value={o.avgQuizScore != null ? `${o.avgQuizScore}%` : '—'} hint={`${o.quizAttempts ?? 0} lượt nộp`} />
        <Stat label="Hoàn thành quiz" value={o.quizCompletionRate != null ? `${o.quizCompletionRate}%` : '—'} />
        <Stat label="Thiếu dữ liệu" value={o.insufficientEvidence ?? 0} />
        <Stat label="Gợi ý hỗ trợ" value={o.supportSuggested ?? 0} />
        <Stat label="Chủ đề đã theo dõi" value={o.conceptMasteries ?? 0} hint={`${o.conceptEvidence ?? 0} bằng chứng`} />
      </div>

      {/* Concepts */}
      <Card className="p-4"><h2 className="mb-3 font-semibold">Thành thạo theo chủ đề</h2>
        {concepts.length === 0 ? (
          <EmptyState
            icon="BookOpen"
            title="Chưa có dữ liệu chủ đề"
            description="Thành thạo chủ đề được cập nhật khi học viên hoàn thành quiz có gắn tags."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted">
                  <th className="py-2 pr-4">Chủ đề</th>
                  <th className="py-2 pr-4">Học viên</th>
                  <th className="py-2 pr-4">Bằng chứng</th>
                  <th className="py-2 pr-4">Thành thạo TB</th>
                  <th className="py-2">Bằng chứng gần nhất</th>
                </tr>
              </thead>
              <tbody>
                {concepts.map((c) => (
                  <tr key={c.concept} className="border-b last:border-0">
                    <td className="py-2 pr-4 font-medium">{c.concept}</td>
                    <td className="py-2 pr-4">{c.learners}</td>
                    <td className="py-2 pr-4">{c.evidence}</td>
                    <td className="py-2 pr-4">
                      {c.avgMastery != null ? `${c.avgMastery}%` : '—'}
                    </td>
                    <td className="py-2 text-muted">
                      {c.lastEvidenceAt
                        ? new Date(c.lastEvidenceAt).toLocaleDateString('vi-VN')
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Learner list + drilldown */}
      <Card className="p-4"><h2 className="mb-3 font-semibold">Học viên</h2>
        {learners.length === 0 ? (
          <EmptyState
            icon="Users"
            title="Chưa có học viên"
            description="Nhập danh sách lớp để bắt đầu thu thập bằng chứng học tập."
          />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            <ul className="divide-y">
              {learners.map((l) => (
                <li key={l._id} className="flex items-center justify-between gap-2 py-2">
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {l.rosterLabel || l.pseudonym}
                    </p>
                    <p className="text-xs text-muted">{l.pseudonym}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={l.status === 'active' ? 'success' : 'neutral'}>
                      {l.status === 'active' ? 'Đã kích hoạt' : 'Chờ kích hoạt'}
                    </Badge>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => openLearner(l._id)}
                    >
                      Báo cáo
                    </Button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="rounded-lg border p-4">
              {!selected ? (
                <p className="text-sm text-muted">
                  Chọn một học viên để xem dòng thời gian học tập, lịch sử quiz,
                  thành thạo chủ đề và chỉ báo hỗ trợ.
                </p>
              ) : selected.loading ? (
                <Skeleton className="h-40" />
              ) : selected.error ? (
                <p className="text-sm text-danger">Không tải được báo cáo.</p>
              ) : (
                <LearnerReport report={selected} />
              )}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

function LearnerReport({ report }) {
  const s = report.support ?? {};
  const badge = SUPPORT_LABEL[s.status] ?? SUPPORT_LABEL.on_track;
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">
          {report.learner?.rosterLabel || report.learner?.pseudonym}
        </h3>
        <Badge variant={badge.variant}>{badge.label}</Badge>
      </div>

      {(s.reasons ?? []).length > 0 && (
        <div className="rounded-md bg-warning/10 p-3 text-xs">
          <p className="font-medium">Quy tắc kích hoạt:</p>
          <ul className="mt-1 list-inside list-disc">
            {s.reasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <p className="mt-1 text-muted">
            Cỡ mẫu: {s.sampleSize?.sessions ?? 0} phiên,{' '}
            {s.sampleSize?.quizAnswers ?? 0} câu trả lời, {s.sampleSize?.events ?? 0}{' '}
            sự kiện (30 ngày).
          </p>
        </div>
      )}

      <div>
        <h4 className="mb-2 text-sm font-semibold">Dòng thời gian học tập</h4>
        {(report.timeline ?? []).length === 0 ? (
          <p className="text-xs text-muted">Chưa có phiên học nào.</p>
        ) : (
          <ul className="max-h-48 space-y-1 overflow-y-auto text-xs">
            {report.timeline.map((t) => (
              <li key={t.sessionId} className="flex justify-between gap-2">
                <span>
                  {new Date(t.startedAt).toLocaleString('vi-VN')} —{' '}
                  {fmtSeconds(t.activeSeconds)}
                </span>
                <span className="text-muted">
                  {t.endReason ?? t.status}
                  {(t.dataQuality === 'unavailable' ||
                    (t.dataQualityFlags ?? []).length > 0) &&
                    ' · dữ liệu thiếu'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h4 className="mb-2 text-sm font-semibold">Lịch sử quiz</h4>
        {(report.quizHistory ?? []).length === 0 ? (
          <p className="text-xs text-muted">Chưa có bài quiz nào.</p>
        ) : (
          <ul className="space-y-1 text-xs">
            {report.quizHistory.slice(0, 10).map((a) => (
              <li key={a._id} className="flex justify-between">
                <span>{new Date(a.attemptedAt).toLocaleDateString('vi-VN')}</span>
                <span>
                  {a.correctCount}/{a.totalQuestions} đúng — {a.score}%
                  {a.passed ? ' ✓' : ''}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h4 className="mb-2 text-sm font-semibold">Thành thạo chủ đề</h4>
        {(report.concepts ?? []).length === 0 ? (
          <p className="text-xs text-muted">Chưa có bằng chứng chủ đề.</p>
        ) : (
          <ul className="space-y-1 text-xs">
            {report.concepts.slice(0, 10).map((c) => (
              <li key={c.concept} className="flex justify-between gap-2">
                <span className="truncate">{c.concept}</span>
                <span className="shrink-0 text-muted">
                  {c.masteryEstimate != null
                    ? `${Math.round(c.masteryEstimate * 100)}%`
                    : '—'}{' '}
                  · {c.evidenceCount} bằng chứng
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="text-[11px] leading-relaxed text-muted">
        {(s.caveats ?? []).join(' ')} Hành động gợi ý:{' '}
        {(s.suggestedActions ?? []).join(', ')}.
      </p>
    </div>
  );
}
