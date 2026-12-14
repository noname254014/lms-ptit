/**
 * Site Footer — minimal footer for the student project build.
 * No company links, legal pages, socials, or author credits.
 */

import { Link } from 'react-router-dom';

import { Logo } from '../brand/index.js';
import { ROUTES } from '../../utils/constants.js';

const LINKS = [
  { to: ROUTES.catalog, label: 'Khám phá khóa học' },
  { to: ROUTES.teach, label: 'Trở thành giảng viên' },
  { to: ROUTES.dashboard, label: 'Việc học của tôi' },
  { to: ROUTES.instructorClassrooms, label: 'Lớp học trực tiếp' },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      role="contentinfo"
      className="border-t border-border bg-bg-subtle mt-16"
    >
      <div className="mx-auto max-w-7xl px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Logo />
          <p className="text-xs text-text-subtle max-w-xs">
            Nền tảng học tập trực tuyến — đồ án sinh viên.
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            {LINKS.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className="text-text-muted hover:text-primary transition-colors"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-7xl px-6 py-3 text-center text-xs text-text-subtle">
          © {year} Lumen LMS — Đồ án tốt nghiệp.
        </p>
      </div>
    </footer>
  );
}
