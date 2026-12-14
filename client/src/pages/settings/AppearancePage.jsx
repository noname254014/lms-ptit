/**
 * Settings → Appearance.
 *
 * All four controls auto-save through `PreferencesContext.updatePreference`,
 * which already debounces the network sync. The page just renders the
 * controls and shows a "Saved" indicator after each change.
 *
 * Theme is exposed as a 3-way segmented selector (light / dark / system).
 * Font size and density use the same segmented widget so the visual
 * impact previews instantly when the user clicks — applying the class
 * to `<html>` / `<body>` happens in the context.
 */

import { Toggle } from '../../components/ui/index.js';
import { usePreferences } from '../../context/usePreferences.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import {
  AutoSaveIndicator,
  SegmentedControl,
  SettingsRow,
} from './_settingsShared.jsx';
import { useAutoSaveIndicator } from './useAutoSaveIndicator.js';

const THEME_OPTIONS = [
  { value: 'light', label: 'Sáng', icon: 'Sun' },
  { value: 'dark', label: 'Tối', icon: 'Moon' },
  { value: 'system', label: 'Hệ thống', icon: 'Monitor' },
];

const FONT_SIZE_OPTIONS = [
  { value: 'small', label: 'Nhỏ' },
  { value: 'medium', label: 'Vừa' },
  { value: 'large', label: 'Lớn' },
];

const DENSITY_OPTIONS = [
  { value: 'compact', label: 'Gọn' },
  { value: 'comfortable', label: 'Thoải mái' },
  { value: 'spacious', label: 'Rộng rãi' },
];

export default function SettingsAppearancePage() {
  useDocumentTitle('Cài đặt giao diện');
  const { preferences, updatePreference } = usePreferences();
  const { status, markChanged } = useAutoSaveIndicator();

  const handleChange = (key, value) => {
    if (preferences[key] === value) return;
    updatePreference(key, value);
    markChanged();
  };

  return (
    <div className="space-y-10">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-text">Giao diện</h2>
          <p className="text-sm text-text-muted mt-0.5">
            Tùy chỉnh giao diện và cảm giác của Lumen. Thay đổi áp dụng ngay lập tức.
          </p>
        </div>
        <AutoSaveIndicator status={status} />
      </header>

      <SettingsRow
        label="Chủ đề"
        description="Theo hệ điều hành hoặc chọn giao diện cố định."
      >
        <SegmentedControl
          name="theme"
          value={preferences.theme}
          onChange={(value) => handleChange('theme', value)}
          options={THEME_OPTIONS}
        />
      </SettingsRow>

      <SettingsRow
        label="Cỡ chữ"
        description="Phóng to/thu nhỏ chữ nội dung trong toàn ứng dụng."
      >
        <SegmentedControl
          name="fontSize"
          value={preferences.fontSize}
          onChange={(value) => handleChange('fontSize', value)}
          options={FONT_SIZE_OPTIONS}
        />
      </SettingsRow>

      <SettingsRow
        label="Mật độ nội dung"
        description="Thu gọn hoặc giãn khoảng cách trong danh sách và thẻ."
      >
        <SegmentedControl
          name="contentDensity"
          value={preferences.contentDensity}
          onChange={(value) => handleChange('contentDensity', value)}
          options={DENSITY_OPTIONS}
        />
      </SettingsRow>

      <SettingsRow
        label="Hiệu ứng động"
        description="Tắt để tôn trọng tùy chọn giảm chuyển động trên toàn nền tảng."
      >
        <Toggle
          checked={preferences.animations}
          onChange={(next) => handleChange('animations', next)}
          label={preferences.animations ? 'Bật' : 'Tắt'}
        />
      </SettingsRow>
    </div>
  );
}
