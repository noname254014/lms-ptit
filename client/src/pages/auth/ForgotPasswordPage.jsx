/**
 * `ForgotPasswordPage` — `/forgot-password`.
 *
 * UX:
 *  - Single email input. On submit the API ALWAYS returns 200 + a generic
 *    "if an account exists…" message regardless of whether the email is
 *    registered. Mirroring that on the client (no error states based on
 *    existence) closes the user-enumeration loophole on the front end too.
 *  - Once the request resolves we swap the form for a confirmation panel
 *    so the user gets unambiguous feedback that the request has landed.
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
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import * as authService from '../../services/auth.service.js';
import { ROUTES } from '../../utils/constants.js';
import AuthShell from './_AuthShell.jsx';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordPage() {
  useDocumentTitle('Quên mật khẩu');

  const emailRef = useRef(null);
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedFor, setSubmittedFor] = useState('');

  useEffect(() => {
    emailRef.current?.focus();
  }, []);

  const validate = (value) => {
    if (!value) return 'Vui lòng nhập email.';
    if (!EMAIL_REGEX.test(value)) return 'Nhập địa chỉ email hợp lệ.';
    return '';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setTouched(true);
    const validation = validate(email);
    setError(validation);
    if (validation) return;

    setSubmitting(true);
    try {
      await authService.forgotPassword(email.trim());
      setSubmittedFor(email.trim());
      toast.success('Nếu tài khoản tồn tại, liên kết đặt lại mật khẩu sẽ được gửi đi.');
    } catch (err) {
      // Server-side validation / rate-limit failures are the only branches
      // that reach here — actual existence is never leaked.
      const message = err?.message || 'Hiện không thể gửi yêu cầu đặt lại mật khẩu.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Seo title="Quên mật khẩu" noIndex />
      <AuthShell
        title={submittedFor ? 'Kiểm tra email của bạn' : 'Bạn quên mật khẩu?'}
        subtitle={
          submittedFor
            ? `Nếu tồn tại tài khoản với địa chỉ ${submittedFor}, bạn sẽ sớm nhận được liên kết đặt lại mật khẩu.`
            : 'Nhập email liên kết với tài khoản của bạn và chúng tôi sẽ gửi liên kết đặt lại mật khẩu.'
        }
        footerLink={
          <>
            Đã nhớ ra?{' '}
            <Link
              to={ROUTES.login}
              className="font-medium text-primary hover:underline underline-offset-4"
            >
              Quay lại đăng nhập
            </Link>
          </>
        }
      >
        {submittedFor ? (
          <div className="space-y-5">
            <Alert variant="success" title="Đã gửi liên kết đặt lại">
              Liên kết hết hạn sau 15 phút. Hãy kiểm tra thư mục thư rác
              nếu bạn không thấy nó sau vài phút.
            </Alert>

            <div className="flex gap-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setSubmittedFor('');
                  setEmail('');
                }}
                leftIcon={<Icon name="RotateCcw" size={16} />}
              >
                Thử email khác
              </Button>
              <Button
                as={Link}
                to={ROUTES.login}
                rightIcon={<Icon name="ArrowRight" size={16} />}
              >
                Quay lại đăng nhập
              </Button>
            </div>
          </div>
        ) : (
          <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
            <FormField label="Email" required error={touched ? error : undefined}>
              {(props) => (
                <Input
                  {...props}
                  ref={emailRef}
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  onBlur={() => {
                    setTouched(true);
                    setError(validate(email));
                  }}
                  leadingIcon={<Icon name="Mail" size={18} />}
                />
              )}
            </FormField>

            <Button
              type="submit"
              size="lg"
              loading={submitting}
              className="w-full"
              rightIcon={!submitting && <Icon name="ArrowRight" size={18} />}
            >
              Gửi liên kết đặt lại
            </Button>
          </form>
        )}
      </AuthShell>
    </>
  );
}
