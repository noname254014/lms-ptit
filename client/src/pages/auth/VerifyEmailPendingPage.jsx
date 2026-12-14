/**
 * `VerifyEmailPendingPage` — `/verify-email/pending`.
 *
 * Landing page for the post-register flow and the "didn't get the email"
 * recovery path. Shows the user's address (when authenticated) and a
 * resend button protected by a 60-second client-side cooldown so a
 * panicked user can't click their way past the server-side rate limit.
 *
 * Anonymous visitors (e.g. somebody pasted the URL after closing the
 * browser tab) get a small email field so they can still kick off a
 * resend without signing in. The server returns the same generic envelope
 * regardless of whether the email exists, preserving the no-enumeration
 * guarantee.
 */

import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import { Seo } from '../../components/seo/index.js';
import {
  Alert,
  Button,
  FormField,
  Icon,
  Input,
  toast,
} from '../../components/ui/index.js';
import { useAuth } from '../../context/useAuth.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import * as authService from '../../services/auth.service.js';
import { ROUTES } from '../../utils/constants.js';
import AuthShell from './_AuthShell.jsx';

const RESEND_COOLDOWN_S = 60;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function VerifyEmailPendingPage() {
  useDocumentTitle('Xác minh email');
  const { user, isAuthenticated, isEmailVerified } = useAuth();

  const knownEmail = user?.email ?? '';
  const [email, setEmail] = useState(knownEmail);
  const [emailError, setEmailError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    intervalRef.current = setInterval(() => {
      setCooldown((value) => (value <= 1 ? 0 : value - 1));
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [cooldown]);

  if (isAuthenticated && isEmailVerified) {
    return (
      <>
        <Seo title="Email đã xác minh" noIndex />
        <AuthShell
          title="Bạn đã sẵn sàng"
          subtitle="Email của bạn đã được xác minh. Quay lại bảng điều khiển bất cứ khi nào bạn sẵn sàng."
        >
          <Button
            as={Link}
            to={ROUTES.dashboard}
            className="w-full"
            size="lg"
            rightIcon={<Icon name="ArrowRight" size={16} />}
          >
            Đến bảng điều khiển
          </Button>
        </AuthShell>
      </>
    );
  }

  const handleResend = async (event) => {
    event?.preventDefault();
    if (cooldown > 0 || submitting) return;

    let target = knownEmail;
    if (!isAuthenticated) {
      const trimmed = email.trim();
      if (!trimmed) {
        setEmailError('Vui lòng nhập email.');
        return;
      }
      if (!EMAIL_REGEX.test(trimmed)) {
        setEmailError('Nhập địa chỉ email hợp lệ.');
        return;
      }
      target = trimmed;
      setEmailError('');
    }

    setSubmitting(true);
    try {
      await authService.resendVerification(target);
      toast.success('Nếu tài khoản của bạn chưa xác minh, liên kết mới sẽ được gửi đi.');
      setCooldown(RESEND_COOLDOWN_S);
    } catch (err) {
      toast.error(err?.message || 'Hiện không thể gửi lại. Vui lòng thử lại sau ít phút.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Seo title="Xác minh email" noIndex />
      <AuthShell
        title="Kiểm tra hộp thư đến"
        subtitle={
          knownEmail
            ? `Chúng tôi đã gửi liên kết xác minh đến ${knownEmail}. Nhấp vào để kích hoạt tài khoản.`
            : 'Chúng tôi đã gửi liên kết xác minh đến email của bạn. Nhấp vào để kích hoạt tài khoản.'
        }
        footerLink={
          <>
            Sai tài khoản?{' '}
            <Link
              to={ROUTES.login}
              className="font-medium text-primary hover:underline underline-offset-4"
            >
              Đăng nhập bằng tài khoản khác
            </Link>
          </>
        }
      >
        <div className="space-y-5">
          <Alert variant="info" title="Không nhận được email?">
            Kiểm tra thư mục thư rác, hoặc nhấp bên dưới để gửi lại.
            Liên kết hết hạn sau 24 giờ.
          </Alert>

          <form noValidate onSubmit={handleResend} className="flex flex-col gap-4">
            {!isAuthenticated && (
              <FormField label="Email" required error={emailError}>
                {(props) => (
                  <Input
                    {...props}
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    leadingIcon={<Icon name="Mail" size={18} />}
                  />
                )}
              </FormField>
            )}

            <Button
              type="submit"
              size="lg"
              loading={submitting}
              disabled={cooldown > 0}
              leftIcon={!submitting && <Icon name="MailPlus" size={18} />}
              className="w-full"
            >
              {cooldown > 0
                ? `Gửi lại sau ${cooldown}s`
                : 'Gửi lại email xác minh'}
            </Button>
          </form>
        </div>
      </AuthShell>
    </>
  );
}
