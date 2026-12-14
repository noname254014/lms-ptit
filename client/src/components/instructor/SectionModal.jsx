/**
 * `SectionModal` — single-field dialog for creating or renaming a section.
 *
 * The section schema only exposes a `title` to the authoring UI
 * (`courseId` and `order` are server-derived), so the modal is reduced
 * to one validated input. Both create and edit flows share this view —
 * the parent toggles `mode` and provides the handler.
 *
 * Validation mirrors `Section.model.js` (3–120 chars). The form refuses
 * to submit while empty / out of bounds and surfaces inline guidance so
 * the request never round-trips an obvious mistake.
 */

import { useEffect, useRef, useState } from 'react';

import {
  Button,
  FormField,
  Input,
  Modal,
  toast,
} from '../ui/index.js';

const TITLE_MIN = 3;
const TITLE_MAX = 120;

const validateTitle = (value) => {
  const trimmed = (value ?? '').trim();
  if (trimmed.length < TITLE_MIN) {
    return `Tên phải có ít nhất ${TITLE_MIN} ký tự.`;
  }
  if (trimmed.length > TITLE_MAX) {
    return `Tên phải có tối đa ${TITLE_MAX} ký tự.`;
  }
  return '';
};

export function SectionModal({
  open,
  mode = 'create',
  initialTitle = '',
  onClose,
  onSubmit,
}) {
  const [title, setTitle] = useState(initialTitle);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setTitle(initialTitle);
    setError('');
    setSubmitting(false);
    // Defer focus until after the modal enter animation settles
    // so the focus trap doesn't fight the panel mount.
    const id = setTimeout(() => inputRef.current?.focus(), 60);
    return () => clearTimeout(id);
  }, [open, initialTitle]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validation = validateTitle(title);
    if (validation) {
      setError(validation);
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit?.(title.trim());
    } catch (err) {
      const message =
        err?.response?.data?.message ??
        err?.message ??
        'Không thể lưu chương. Vui lòng thử lại.';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={submitting ? () => null : onClose}
      title={mode === 'create' ? 'Thêm chương' : 'Đổi tên chương'}
      description={
        mode === 'create'
          ? 'Chương nhóm các bài học liên quan thành phần học.'
          : 'Hãy đặt tên rõ ràng, dễ hiểu để học viên nhận biết.'
      }
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={submitting}>
            Hủy
          </Button>
          <Button
            onClick={handleSubmit}
            loading={submitting}
            disabled={Boolean(validateTitle(title))}
          >
            {mode === 'create' ? 'Tạo chương' : 'Lưu thay đổi'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField
          label="Tên chương"
          required
          error={error}
          helper={`Từ ${TITLE_MIN}–${TITLE_MAX} ký tự.`}
        >
          {(props) => (
            <Input
              {...props}
              ref={inputRef}
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                if (error) setError('');
              }}
              placeholder="Ví dụ: Bắt đầu làm quen"
              maxLength={TITLE_MAX}
            />
          )}
        </FormField>
      </form>
    </Modal>
  );
}

export default SectionModal;
