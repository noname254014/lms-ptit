/**
 * ClassroomDetailPage — roster management + ASC credential issuance
 * (docs/Math.md §3.2, §11).
 *
 * Raw activation/recovery secrets are shown EXACTLY ONCE after import /
 * reissue — the server only persists HMAC hashes. The page builds a
 * ready-to-share activation URL per learner:
 *   <origin>/activate?credential=<id>&code=<secret>
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { Seo } from '../../components/seo/index.js';
import {
  Alert,
  Badge,
  Button,
  Card,
  ConfirmModal,
  EmptyState,
  FormField,
  Icon,
  Input,
  Modal,
  Skeleton,
  Textarea,
  toast,
} from '../../components/ui/index.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import {
  getClassroom,
  importRoster,
  issueCredentials,
  revokeIdentity,
  updateClassroom,
} from '../../services/classroom.service.js';
import { ROUTES } from '../../utils/constants.js';

const identityStatusLabel = { pending: 'Chờ kích hoạt', active: 'Đã kích hoạt', revoked: 'Đã thu hồi' };

const classroomStatusMeta = {
  active: { variant: 'success', label: 'Đang học' },
  closed: { variant: 'neutral', label: 'Đã kết thúc' },
  archived: { variant: 'neutral', label: 'Lưu trữ' },
};

const buildActivationUrl = (credentialId, code) =>
  `${window.location.origin}${ROUTES.classroomActivate}?credential=${credentialId}&code=${encodeURIComponent(code)}`;

export default function ClassroomDetailPage() {
  const { id } = useParams();
  useDocumentTitle('Lớp học');
  const [classroom, setClassroom] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);

  const [importOpen, setImportOpen] = useState(false);
  const [rosterText, setRosterText] = useState('');
  const [importing, setImporting] = useState(false);
  const [issuedCards, setIssuedCards] = useState(null); // one-time secrets view
  const [reissueTarget, setReissueTarget] = useState(null);
  const [revokeTarget, setRevokeTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await getClassroom(id);
      setClassroom(data?.classroom ?? null);
      setStatus('ready');
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Không thể tải lớp học.');
      setStatus('error');
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const identities = useMemo(() => classroom?.identities ?? [], [classroom]);

  const handleImport = async () => {
    const rows = rosterText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        // "Label" or "Label,studentCode" per line.
        const [label, studentCode] = line.split(',').map((s) => s.trim());
        return { label, ...(studentCode ? { studentCode } : {}) };
      });
    if (rows.length === 0) {
      toast.error('Nhập ít nhất một dòng tên học viên.');
      return;
    }
    setImporting(true);
    try {
      const result = await importRoster(id, rows);
      const created = result?.created ?? [];
      toast.success(`Đã thêm ${created.length} học viên.`);
      setImportOpen(false);
      setRosterText('');
      if (created.length > 0) {
        setIssuedCards({
          title: 'Mã kích hoạt vừa tạo',
          warning:
            'Các mã chỉ hiển thị MỘT LẦN này. Sao chép hoặc tải xuống ngay — máy chủ không lưu mã gốc.',
          cards: created.map((c) => ({
            rosterLabel: c.rosterLabel,
            pseudonym: c.pseudonym,
            activationUrl: buildActivationUrl(c.activationCredentialId, c.activationCode),
            recoveryCode: c.recoveryCode,
          })),
        });
      }
      await load();
    } catch (err) {
      toast.error(err?.response?.data?.message ?? 'Nhập danh sách thất bại.');
    } finally {
      setImporting(false);
    }
  };

  const handleReissue = async () => {
    if (!reissueTarget) return;
    setActionLoading(true);
    try {
      const result = await issueCredentials(id, reissueTarget._id);
      const s = result?.secrets ?? {};
      setIssuedCards({
        title: `Mã mới cho ${reissueTarget.rosterLabel}`,
        warning: 'Mã cũ đã bị thu hồi. Mã mới chỉ hiển thị một lần.',
        cards: [
          {
            rosterLabel: reissueTarget.rosterLabel,
            pseudonym: reissueTarget.pseudonym,
            activationUrl: s.ids?.activation
              ? buildActivationUrl(s.ids.activation, s.activation)
              : '',
            recoveryCode: s.recovery ?? '',
          },
        ],
      });
      setReissueTarget(null);
      await load();
    } catch (err) {
      toast.error(err?.response?.data?.message ?? 'Không thể cấp lại mã.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRevoke = async (reissue) => {
    if (!revokeTarget) return;
    setActionLoading(true);
    try {
      const result = await revokeIdentity(id, revokeTarget._id, { reissue });
      if (reissue && result?.reissued) {
        const r = result.reissued;
        setIssuedCards({
          title: `Mã kích hoạt lại cho ${revokeTarget.rosterLabel}`,
          warning: 'Danh tính cũ đã thu hồi. Mã mới chỉ hiển thị một lần.',
          cards: [
            {
              rosterLabel: revokeTarget.rosterLabel,
              pseudonym: revokeTarget.pseudonym,
              activationUrl: r.activationCredentialId
                ? buildActivationUrl(r.activationCredentialId, r.activationCode)
                : '',
              recoveryCode: r.recoveryCode ?? '',
            },
          ],
        });
      } else {
        toast.success('Đã thu hồi danh tính.');
      }
      setRevokeTarget(null);
      await load();
    } catch (err) {
      toast.error(err?.response?.data?.message ?? 'Không thể thu hồi.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!classroom) return;
    const next = classroom.status === 'active' ? 'closed' : 'active';
    try {
      await updateClassroom(id, { status: next });
      toast.success(next === 'active' ? 'Đã mở lại lớp.' : 'Đã đóng lớp.');
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message ?? 'Không thể cập nhật trạng thái.');
    }
  };

  const copyAll = async () => {
    if (!issuedCards) return;
    const text = issuedCards.cards
      .map((c) => `${c.rosterLabel} (${c.pseudonym})\n${c.activationUrl}\nMã khôi phục: ${c.recoveryCode}`)
      .join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Đã sao chép toàn bộ mã.');
    } catch {
      toast.error('Không thể sao chép — hãy chọn và copy thủ công.');
    }
  };

  /* ------------------------------ render ------------------------------ */

  if (status === 'loading') {
    return (
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 space-y-4">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-48 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }
  if (status === 'error' || !classroom) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
        <Alert variant="danger" title="Không tải được lớp học">
          {error}
        </Alert>
        <div className="mt-4">
          <Link to={ROUTES.instructorClassrooms}>
            <Button variant="ghost" leftIcon={<Icon name="ArrowLeft" size={14} />}>
              Quay lại danh sách lớp
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 lg:py-10">
      <Seo title={classroom.title} noIndex />

      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <Link
            to={ROUTES.instructorClassrooms}
            className="inline-flex items-center gap-1 text-sm text-text-muted hover:text-text"
          >
            <Icon name="ArrowLeft" size={14} />
            Tất cả lớp học
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight text-text truncate">
              {classroom.title}
            </h1>
            <Badge variant={classroomStatusMeta[classroom.status]?.variant ?? 'neutral'}>{classroomStatusMeta[classroom.status]?.label ?? classroom.status}</Badge>
          </div>
          <p className="text-sm text-text-muted">
            {classroom.course?.title ?? ''} · {identities.length} học viên ·{' '}
            {identities.filter((i) => i.status === 'active').length} đã kích hoạt
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link to={ROUTES.instructorClassroomAnalytics(id)}>
            <Button variant="outline" leftIcon={<Icon name="ChartColumn" size={14} />}>
              Phân tích
            </Button>
          </Link>
          <Button
            variant="outline"
            onClick={handleToggleStatus}
            leftIcon={<Icon name={classroom.status === 'active' ? 'Lock' : 'Unlock'} size={14} />}
          >
            {classroom.status === 'active' ? 'Đóng lớp' : 'Mở lại lớp'}
          </Button>
          <Button
            leftIcon={<Icon name="UserPlus" size={14} />}
            onClick={() => setImportOpen(true)}
            disabled={classroom.status === 'archived'}
          >
            Nhập danh sách
          </Button>
        </div>
      </header>

      {identities.length === 0 ? (
        <EmptyState
          icon="Users"
          title="Chưa có học viên"
          description="Nhập danh sách lớp (mỗi dòng một tên) để phát mã kích hoạt."
          action={
            <Button onClick={() => setImportOpen(true)} leftIcon={<Icon name="Upload" size={14} />}>
              Nhập danh sách
            </Button>
          }
        />
      ) : (
        <Card className="overflow-hidden p-0">
          <ul className="divide-y divide-border">
            {identities.map((it) => (
              <li key={it._id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-text">{it.rosterLabel}</p>
                  <p className="text-xs text-text-muted">
                    {it.pseudonym}
                    {it.activatedAt ? ` · kích hoạt ${new Date(it.activatedAt).toLocaleDateString('vi-VN')}` : ''}
                  </p>
                </div>
                <Badge variant={it.status === 'active' ? 'success' : it.status === 'revoked' ? 'danger' : 'neutral'}>
                  {identityStatusLabel[it.status] ?? it.status}
                </Badge>
                {it.status !== 'revoked' && (
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setReissueTarget(it)}
                    >
                      Cấp lại mã
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setRevokeTarget(it)}
                    >
                      Thu hồi
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Roster import -------------------------------------------------- */}
      <Modal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Nhập danh sách học viên"
        description="Mỗi dòng một học viên: Tên hiển thị hoặc Tên,mã học sinh (tùy chọn)."
        size="lg"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setImportOpen(false)}>
              Hủy
            </Button>
            <Button onClick={handleImport} disabled={importing}>
              {importing ? 'Đang nhập…' : 'Tạo mã kích hoạt'}
            </Button>
          </div>
        }
      >
        <FormField label="Danh sách" hideLabel>
          {(props) => (
            <Textarea
              {...props}
              value={rosterText}
              onChange={(e) => setRosterText(e.target.value)}
              rows={10}
              placeholder={'Nguyễn Văn A\nTrần Thị B,HS-002\nLê Văn C'}
            />
          )}
        </FormField>
      </Modal>

      {/* One-time secrets ------------------------------------------------ */}
      <Modal
        open={issuedCards !== null}
        onClose={() => setIssuedCards(null)}
        title={issuedCards?.title ?? 'Mã kích hoạt'}
        description={issuedCards?.warning}
        size="xl"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={copyAll} leftIcon={<Icon name="Copy" size={14} />}>
              Sao chép tất cả
            </Button>
            <Button onClick={() => setIssuedCards(null)}>Đã lưu — đóng</Button>
          </div>
        }
      >
        <ul className="max-h-[60vh] space-y-3 overflow-y-auto">
          {(issuedCards?.cards ?? []).map((card, idx) => (
            <li key={idx} className="rounded-lg border border-border p-3">
              <p className="text-sm font-medium text-text">
                {card.rosterLabel} <span className="text-text-muted">({card.pseudonym})</span>
              </p>
              <div className="mt-2 space-y-1">
                <p className="break-all rounded bg-bg-subtle px-2 py-1 font-mono text-xs text-text">
                  {card.activationUrl}
                </p>
                <p className="text-xs text-text-muted">
                  Mã khôi phục: <span className="font-mono">{card.recoveryCode}</span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Modal>

      {/* Reissue confirm ------------------------------------------------- */}
      <ConfirmModal
        open={reissueTarget !== null}
        loading={actionLoading}
        onClose={() => setReissueTarget(null)}
        onConfirm={handleReissue}
        title={`Cấp lại mã cho "${reissueTarget?.rosterLabel}"?`}
        description="Mã kích hoạt và mã khôi phục hiện tại sẽ bị thu hồi và thay bằng mã mới."
        confirmLabel="Cấp mã mới"
      />

      {/* Revoke confirm --------------------------------------------------- */}
      <ConfirmModal
        open={revokeTarget !== null}
        loading={actionLoading}
        onClose={() => setRevokeTarget(null)}
        onConfirm={() => handleRevoke(true)}
        title={`Thu hồi "${revokeTarget?.rosterLabel}"?`}
        description="Danh tính và mọi mã chưa dùng sẽ bị thu hồi. Sau đó bạn có thể cấp mã kích hoạt mới."
        confirmLabel="Thu hồi & cấp mã mới"
        danger
      />
    </div>
  );
}
