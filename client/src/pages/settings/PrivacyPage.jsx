/**
 * Settings → Privacy.
 *
 * Two binary preferences that control the public profile surface:
 *   - `showEmail`            — exposes the email field on `/u/:id`.
 *   - `showEnrolledCourses`  — exposes the learner stats counter.
 *
 * Both auto-save through `PreferencesContext`. The server enforces
 * the same flags when serving `GET /api/users/:id`, so flipping a
 * toggle here immediately changes what other users see.
 */

import { Toggle } from '../../components/ui/index.js';
import { usePreferences } from '../../context/usePreferences.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import {
  AutoSaveIndicator,
  SettingsRow,
} from './_settingsShared.jsx';
import { useAutoSaveIndicator } from './useAutoSaveIndicator.js';

export default function SettingsPrivacyPage() {
  useDocumentTitle('Cài đặt quyền riêng tư');
  const { preferences, updatePreference } = usePreferences();
  const { status, markChanged } = useAutoSaveIndicator();

  const handleChange = (key, value) => {
    updatePreference(`privacy.${key}`, value);
    markChanged();
  };

  const privacy = preferences.privacy ?? {};

  return (
    <div className="space-y-10">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-text">Quyền riêng tư</h2>
          <p className="text-sm text-text-muted mt-0.5">
            Chọn những gì người học khác có thể thấy trên hồ sơ công khai của bạn.
          </p>
        </div>
        <AutoSaveIndicator status={status} />
      </header>

      <SettingsRow
        label="Hiển thị email trên hồ sơ công khai"
        description="Khi tắt, email của bạn bị ẩn khỏi `/u/your-id` kể cả khi người khác đã đăng nhập."
      >
        <Toggle
          checked={Boolean(privacy.showEmail)}
          onChange={(next) => handleChange('showEmail', next)}
          label={privacy.showEmail ? 'Hiển thị' : 'Ẩn'}
        />
      </SettingsRow>

      <SettingsRow
        label="Hiển thị số khóa học đã đăng ký"
        description="Hiển thị số khóa học bạn đang học. Tên từng khóa học không bao giờ được chia sẻ."
      >
        <Toggle
          checked={privacy.showEnrolledCourses !== false}
          onChange={(next) => handleChange('showEnrolledCourses', next)}
          label={
            privacy.showEnrolledCourses !== false ? 'Hiển thị' : 'Ẩn'
          }
        />
      </SettingsRow>
    </div>
  );
}
