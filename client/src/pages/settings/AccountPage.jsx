/**
 * Settings → Account.
 *
 * Three independent panels:
 *   1. Email (read-only) — surfacing it under Account avoids the
 *      classic "where do I change my email?" hunt; even though the
 *      field is locked, putting it here matches user expectation.
 *   2. Change password — explicit submit, requires the current
 *      password (server-enforced; the client mirrors that contract
 *      so validation errors surface inline before the round-trip).
 *   3. Delete account — danger zone, gated by a `Modal` that
 *      requires the user to retype their password AND the literal
 *      string "DELETE" so they cannot fat-finger the action.
 *
 * On successful deletion we logout (which also clears the token and
 * redirects to `/login`).
 */

import { useState } from 'react';

import {
  Alert,
  Button,
  FormField,
  Icon,
  Input,
  Modal,
  toast,
} from '../../components/ui/index.js';
import { useAuth } from '../../context/useAuth.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import * as authService from '../../services/auth.service.js';

const PASSWORD_MIN = 8;
const DELETE_CONFIRMATION = 'DELETE';

const validatePasswordChange = ({ currentPassword, newPassword, confirm }) => {
  const errors = {};
  if (!currentPassword) {
    errors.currentPassword = 'Nhập mật khẩu hiện tại.';
  }
  if (!newPassword) {
    errors.newPassword = 'Nhập mật khẩu mới.';
  } else if (newPassword.length < PASSWORD_MIN) {
    errors.newPassword = `Sử dụng ít nhất ${PASSWORD_MIN} ký tự.`;
  } else if (newPassword === currentPassword) {
    errors.newPassword = 'Mật khẩu mới phải khác mật khẩu hiện tại.';
  }
  if (newPassword && confirm !== newPassword) {
    errors.confirm = 'Mật khẩu không khớp.';
  }
  return errors;
};

const EMPTY_PASSWORD_FORM = {
  currentPassword: '',
  newPassword: '',
  confirm: '',
};

export default function SettingsAccountPage() {
  const { user, logout, logoutAll } = useAuth();
  useDocumentTitle('Cài đặt tài khoản');

  const [passwordForm, setPasswordForm] = useState(EMPTY_PASSWORD_FORM);
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [logoutAllOpen, setLogoutAllOpen] = useState(false);
  const [logoutAllSubmitting, setLogoutAllSubmitting] = useState(false);

  const handleLogoutAll = async () => {
    setLogoutAllSubmitting(true);
    try {
      await logoutAll();
      toast.success('Đã đăng xuất khỏi mọi thiết bị khác.');
      setLogoutAllOpen(false);
    } catch (err) {
      toast.error(err?.message || 'Không thể đăng xuất các thiết bị khác.');
    } finally {
      setLogoutAllSubmitting(false);
    }
  };

  const setPasswordField = (key) => (event) => {
    const value = event.target.value;
    setPasswordForm((prev) => ({ ...prev, [key]: value }));
    if (passwordErrors[key]) {
      setPasswordErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    const errors = validatePasswordChange(passwordForm);
    if (Object.keys(errors).length > 0) {
      setPasswordErrors(errors);
      return;
    }

    setPasswordSubmitting(true);
    try {
      await authService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm(EMPTY_PASSWORD_FORM);
      toast.success('Đã cập nhật mật khẩu.');
    } catch (error) {
      const message =
        error?.response?.data?.message ?? 'Không thể cập nhật mật khẩu.';
      // Surface the "current password is incorrect" path inline instead of
      // a transient toast — it's the most common authentication failure
      // and the user shouldn't have to re-read the toast.
      if (error?.response?.status === 401) {
        setPasswordErrors({ currentPassword: message });
      } else {
        toast.error(message);
      }
    } finally {
      setPasswordSubmitting(false);
    }
  };

  return (
    <div className="space-y-12">
      <section aria-labelledby="email-heading" className="space-y-3">
        <header>
          <h2 id="email-heading" className="text-lg font-semibold text-text">
            Địa chỉ email
          </h2>
          <p className="text-sm text-text-muted mt-0.5">
            Danh tính đăng nhập của bạn. Chưa hỗ trợ đổi email — hãy liên hệ
            bộ phận hỗ trợ nếu bạn cần.
          </p>
        </header>

        <FormField label="Email" hideLabel>
          {(props) => (
            <Input
              {...props}
              type="email"
              value={user?.email ?? ''}
              readOnly
              leadingIcon={<Icon name="Mail" size={16} />}
            />
          )}
        </FormField>
      </section>

      <section aria-labelledby="password-heading" className="space-y-4">
        <header>
          <h2 id="password-heading" className="text-lg font-semibold text-text">
            Đổi mật khẩu
          </h2>
          <p className="text-sm text-text-muted mt-0.5">
            Sử dụng ít nhất {PASSWORD_MIN} ký tự. Kết hợp chữ, số và ký
            hiệu khiến việc đoán trở nên khó hơn rất nhiều.
          </p>
        </header>

        <form onSubmit={handlePasswordSubmit} noValidate className="space-y-4">
          <FormField
            label="Mật khẩu hiện tại"
            required
            error={passwordErrors.currentPassword}
          >
            {(props) => (
              <Input
                {...props}
                type="password"
                autoComplete="current-password"
                value={passwordForm.currentPassword}
                onChange={setPasswordField('currentPassword')}
              />
            )}
          </FormField>

          <FormField
            label="Mật khẩu mới"
            required
            error={passwordErrors.newPassword}
          >
            {(props) => (
              <Input
                {...props}
                type="password"
                autoComplete="new-password"
                value={passwordForm.newPassword}
                onChange={setPasswordField('newPassword')}
              />
            )}
          </FormField>

          <FormField
            label="Xác nhận mật khẩu mới"
            required
            error={passwordErrors.confirm}
          >
            {(props) => (
              <Input
                {...props}
                type="password"
                autoComplete="new-password"
                value={passwordForm.confirm}
                onChange={setPasswordField('confirm')}
              />
            )}
          </FormField>

          <div className="flex justify-end">
            <Button type="submit" loading={passwordSubmitting}>
              Cập nhật mật khẩu
            </Button>
          </div>
        </form>
      </section>

      <section aria-labelledby="sessions-heading" className="space-y-4">
        <header>
          <h2
            id="sessions-heading"
            className="text-lg font-semibold text-text"
          >
            Phiên đang hoạt động
          </h2>
          <p className="text-sm text-text-muted mt-0.5">
            Đăng xuất mọi nơi sẽ kết thúc mọi trình duyệt, tab và thiết bị
            khác mà bạn đang đăng nhập. Dùng khi bạn nghi ngờ có người
            khác truy cập tài khoản của mình.
          </p>
        </header>

        <div className="flex justify-end">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setLogoutAllOpen(true)}
            leftIcon={<Icon name="LogOut" size={16} />}
          >
            Đăng xuất khỏi mọi thiết bị khác
          </Button>
        </div>
      </section>

      <section
        aria-labelledby="danger-heading"
        className="rounded-xl border border-danger/30 bg-danger/5 p-5 space-y-4"
      >
        <header className="flex items-start gap-3">
          <span className="mt-0.5 text-danger">
            <Icon name="AlertTriangle" size={18} />
          </span>
          <div className="flex-1 min-w-0">
            <h2 id="danger-heading" className="text-lg font-semibold text-text">
              Xóa tài khoản
            </h2>
            <p className="text-sm text-text-muted mt-0.5">
              Thao tác này xóa vĩnh viễn hồ sơ, các lượt đăng ký, tiến độ
              và lịch sử bài kiểm tra của bạn. Không thể hoàn tác.
            </p>
          </div>
        </header>

        <div className="flex justify-end">
          <Button
            type="button"
            variant="danger"
            onClick={() => setDeleteOpen(true)}
            leftIcon={<Icon name="Trash2" size={16} />}
          >
            Xóa tài khoản của tôi
          </Button>
        </div>
      </section>

      <DeleteAccountModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onDeleted={logout}
      />

      <Modal
        open={logoutAllOpen}
        onClose={() => (logoutAllSubmitting ? null : setLogoutAllOpen(false))}
        title="Đăng xuất khỏi mọi thiết bị?"
        description="Mọi phiên khác — trình duyệt, di động, bất cứ đâu bạn đang đăng nhập — sẽ bị thu hồi. Bạn vẫn đăng nhập tại đây cho đến khi tự đăng xuất."
        size="sm"
        showCloseButton={!logoutAllSubmitting}
        footer={
          <>
            <Button
              variant="ghost"
              onClick={() => setLogoutAllOpen(false)}
              disabled={logoutAllSubmitting}
            >
              Hủy
            </Button>
            <Button
              variant="primary"
              onClick={handleLogoutAll}
              loading={logoutAllSubmitting}
            >
              Đăng xuất mọi nơi
            </Button>
          </>
        }
      />
    </div>
  );
}

function DeleteAccountModal({ open, onClose, onDeleted }) {
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const reset = () => {
    setPassword('');
    setConfirmation('');
    setError('');
  };

  const handleClose = () => {
    if (deleting) return;
    onClose();
    reset();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (confirmation !== DELETE_CONFIRMATION) {
      setError(`Nhập ${DELETE_CONFIRMATION} để xác nhận.`);
      return;
    }
    if (!password) {
      setError('Nhập mật khẩu của bạn.');
      return;
    }

    setDeleting(true);
    setError('');
    try {
      await authService.deleteAccount({ password });
      toast.success('Tài khoản của bạn đã được xóa.');
      onDeleted();
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Không thể xóa tài khoản.');
      setDeleting(false);
    }
  };

  const canDelete =
    password.length > 0 &&
    confirmation === DELETE_CONFIRMATION &&
    !deleting;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Xóa tài khoản?"
      description="Thao tác này là vĩnh viễn. Chúng tôi không thể khôi phục dữ liệu của bạn sau khi xóa."
      size="sm"
      showCloseButton={!deleting}
      footer={
        <>
          <Button variant="ghost" onClick={handleClose} disabled={deleting}>
            Giữ tài khoản
          </Button>
          <Button
            variant="danger"
            onClick={handleSubmit}
            loading={deleting}
            disabled={!canDelete}
          >
            Xóa tài khoản
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <FormField label="Mật khẩu của bạn" required>
          {(props) => (
            <Input
              {...props}
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={deleting}
            />
          )}
        </FormField>
        <FormField
          label={`Nhập ${DELETE_CONFIRMATION} để xác nhận`}
          required
          helper="Điều này bảo vệ khỏi việc xóa nhầm."
        >
          {(props) => (
            <Input
              {...props}
              type="text"
              autoComplete="off"
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              disabled={deleting}
            />
          )}
        </FormField>
        {error && (
          <Alert variant="danger" title="Không thể xóa tài khoản">
            {error}
          </Alert>
        )}
      </form>
    </Modal>
  );
}
