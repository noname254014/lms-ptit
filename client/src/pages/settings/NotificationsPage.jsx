/**
 * Settings → Notifications.
 *
 * Two transactional email toggles. Auto-saves through
 * `PreferencesContext`; the server uses these flags when deciding
 * whether to dispatch enrollment / quiz-graded notifications.
 *
 * Marketing emails would live next to these once we ship them — the
 * row layout is designed to scale to N toggles without redesign.
 */

import { Toggle } from '../../components/ui/index.js';
import { usePreferences } from '../../context/usePreferences.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import {
  AutoSaveIndicator,
  SettingsRow,
} from './_settingsShared.jsx';
import { useAutoSaveIndicator } from './useAutoSaveIndicator.js';

export default function SettingsNotificationsPage() {
  useDocumentTitle('Cài đặt thông báo');
  const { preferences, updatePreference } = usePreferences();
  const { status, markChanged } = useAutoSaveIndicator();

  const notifications = preferences.notifications ?? {};

  const handleChange = (key, value) => {
    updatePreference(`notifications.${key}`, value);
    markChanged();
  };

  return (
    <div className="space-y-10">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-text">Thông báo</h2>
          <p className="text-sm text-text-muted mt-0.5">
            Chọn email giao dịch nào được gửi đến hộp thư của bạn. Chúng tôi
            không bao giờ gửi marketing nếu bạn chưa đồng ý rõ ràng.
          </p>
        </div>
        <AutoSaveIndicator status={status} />
      </header>

      <SettingsRow
        label="Xác nhận đăng ký"
        description="Gửi email biên nhận mỗi khi tôi đăng ký khóa học mới."
      >
        <Toggle
          checked={notifications.emailOnEnroll !== false}
          onChange={(next) => handleChange('emailOnEnroll', next)}
          label={notifications.emailOnEnroll !== false ? 'Bật' : 'Tắt'}
        />
      </SettingsRow>

      <SettingsRow
        label="Kết quả bài kiểm tra"
        description="Gửi email khi lượt làm bài kiểm tra chấm xong (đạt hoặc trượt)."
      >
        <Toggle
          checked={notifications.emailOnQuizGraded !== false}
          onChange={(next) => handleChange('emailOnQuizGraded', next)}
          label={notifications.emailOnQuizGraded !== false ? 'Bật' : 'Tắt'}
        />
      </SettingsRow>
    </div>
  );
}
