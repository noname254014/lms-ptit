/**
 * ClassroomActivatePage — public ASC activation flow (docs/Math.md §3.2).
 *
 * URL: /activate?credential=<credentialId>&code=<activation-secret>
 * (also reachable manually by typing/pasting the code).
 *
 * Flow: generate non-extractable ECDSA P-256 key → POST /activate →
 * store {token, identity} for the session → learner lands on the class
 * course (future phases wire learning sessions/quiz to this identity).
 */

import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import { Seo } from '../components/seo/index.js';
import {
  Alert,
  Button,
  Card,
  FormField,
  Icon,
  Input,
} from '../components/ui/index.js';
import { ascActivate } from '../services/classroom.service.js';
import {
  ascSupported,
  generateDeviceKeyPair,
  saveDeviceKey,
} from '../utils/ascClient.js';
import { setAscSession } from '../utils/ascSession.js';
import { ROUTES } from '../utils/constants.js';

export default function ClassroomActivatePage() {
  const [params] = useSearchParams();
  const [credentialId, setCredentialId] = useState(params.get('credential') ?? '');
  const [code, setCode] = useState(params.get('code') ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [done, setDone] = useState(null);

  const supported = useMemo(() => ascSupported(), []);
  const hasParams = Boolean(params.get('credential') && params.get('code'));

  const handleActivate = async () => {
    setError(null);
    setBusy(true);
    try {
      const device = await generateDeviceKeyPair();
      const result = await ascActivate({
        credentialId: credentialId.trim(),
        secret: code.trim(),
        publicKeyJwk: device.publicJwk,
      });
      const identity = result?.identity;
      await saveDeviceKey(identity.id, device);
      setAscSession({
        token: result.token,
        identityId: identity.id,
        pseudonym: identity.pseudonym,
        classroomId: identity.classroomId,
        classroomTitle: identity.classroomTitle,
        courseId: identity.courseId,
      });
      setDone(identity);
    } catch (err) {
      setError(err?.message ?? 'Kích hoạt thất bại. Kiểm tra lại mã và thử lại.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-12">
      <Seo title="Kích hoạt lớp học" noIndex />
      <Card className="p-6 sm:p-8">
        <div className="mb-5 flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon name="GraduationCap" size={20} />
          </span>
          <div>
            <h1 className="text-xl font-semibold text-text">Kích hoạt tài khoản lớp học</h1>
            <p className="text-sm text-text-muted">
              Nhập mã kích hoạt giáo viên đã phát cho bạn.
            </p>
          </div>
        </div>

        {!supported && (
          <Alert variant="warning" title="Trình duyệt không hỗ trợ" className="mb-4">
            Tính năng cần Web Crypto và IndexedDB (Chrome, Edge, Safari, Firefox bản mới).
          </Alert>
        )}

        {done ? (
          <div className="space-y-4">
            <Alert variant="success" title="Kích hoạt thành công">
              Chào <strong>{done.pseudonym}</strong>! Bạn đã tham gia lớp{' '}
              <strong>{done.classroomTitle}</strong>.
            </Alert>
            <p className="text-sm text-text-muted">
              Khóa bảo mật đã được lưu trong trình duyệt này. Giữ nguyên trình
              duyệt/profile để tiếp tục học; nếu mất, dùng mã khôi phục.
            </p>
            <div className="flex flex-col gap-2">
              <Link to={ROUTES.classroom}>
                <Button className="w-full">Vào lớp học</Button>
              </Link>
              <Link to={ROUTES.home ?? '/'}>
                <Button variant="ghost" className="w-full">Về trang chủ</Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {hasParams && (
              <Alert variant="info" title="Đã nhận mã từ liên kết">
                Kiểm tra lại mã rồi nhấn Kích hoạt.
              </Alert>
            )}
            <FormField label="Mã kích hoạt (credential)">
              {(props) => (
                <Input
                  {...props}
                  value={credentialId}
                  onChange={(e) => setCredentialId(e.target.value)}
                  placeholder="ID trong liên kết kích hoạt"
                  autoComplete="off"
                />
              )}
            </FormField>
            <FormField label="Mã bí mật">
              {(props) => (
                <Input
                  {...props}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="XXXX-XXXX-…"
                  autoComplete="off"
                />
              )}
            </FormField>
            {error && (
              <Alert variant="danger" title="Không thể kích hoạt">
                {error}
              </Alert>
            )}
            <Button
              className="w-full"
              onClick={handleActivate}
              disabled={busy || !supported || !credentialId.trim() || !code.trim()}
            >
              {busy ? 'Đang kích hoạt…' : 'Kích hoạt'}
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
