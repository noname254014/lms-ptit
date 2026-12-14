/**
 * ClassroomsPage — instructor list of teaching cohorts (docs/Math.md §3.1).
 * Each classroom binds a reusable Course to a roster of ASC identities.
 */

import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { Seo } from '../../components/seo/index.js';
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  FormField,
  Icon,
  Input,
  Modal,
  Select,
  Skeleton,
  toast,
} from '../../components/ui/index.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { getMyCourses } from '../../services/course.service.js';
import {
  createClassroom,
  listMyClassrooms,
} from '../../services/classroom.service.js';
import { ROUTES } from '../../utils/constants.js';

const STATUS_LABELS = {
  active: 'Đang học',
  closed: 'Đã kết thúc',
  archived: 'Lưu trữ',
};

const STATUS_VARIANTS = {
  active: 'success',
  closed: 'neutral',
  archived: 'neutral',
};

export default function ClassroomsPage() {
  useDocumentTitle('Lớp học');
  const [classrooms, setClassrooms] = useState([]);
  const [courses, setCourses] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ title: '', courseId: '', description: '' });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setStatus('loading');
    setError(null);
    try {
      const [cls, crs] = await Promise.all([
        listMyClassrooms({ limit: 50 }),
        getMyCourses({ limit: 100 }),
      ]);
      setClassrooms(cls?.classrooms ?? []);
      setCourses(crs?.data?.items ?? []);
      setStatus('ready');
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Không thể tải danh sách lớp học.');
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async () => {
    if (!form.title.trim() || !form.courseId) {
      toast.error('Nhập tiêu đề lớp và chọn khóa học.');
      return;
    }
    setSaving(true);
    try {
      await createClassroom({
        title: form.title.trim(),
        courseId: form.courseId,
        description: form.description.trim(),
      });
      toast.success('Đã tạo lớp học.');
      setCreateOpen(false);
      setForm({ title: '', courseId: '', description: '' });
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message ?? 'Không thể tạo lớp học.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 lg:py-10">
      <Seo title="Lớp học" noIndex />

      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-text">
            Lớp học
          </h1>
          <p className="text-sm text-text-muted">
            Mỗi lớp gắn một khóa học với danh sách học viên dùng mã kích hoạt
            ẩn danh (ASC).
          </p>
        </div>
        <Button
          leftIcon={<Icon name="Plus" size={16} />}
          onClick={() => setCreateOpen(true)}
        >
          Lớp học mới
        </Button>
      </header>

      {status === 'loading' && (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      )}

      {status === 'error' && (
        <Alert variant="danger" title="Lỗi tải dữ liệu">
          {error}
          <div className="mt-3">
            <Button variant="outline" size="sm" onClick={load}>
              Thử lại
            </Button>
          </div>
        </Alert>
      )}

      {status === 'ready' && classrooms.length === 0 && (
        <EmptyState
          icon="Users"
          title="Chưa có lớp học nào"
          description="Tạo lớp học đầu tiên để phát mã kích hoạt cho học viên."
          action={
            <Button onClick={() => setCreateOpen(true)} leftIcon={<Icon name="Plus" size={14} />}>
              Tạo lớp học
            </Button>
          }
        />
      )}

      {status === 'ready' && classrooms.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {classrooms.map((cls) => (
            <Link key={cls._id} to={ROUTES.instructorClassroom(cls._id)}>
              <Card className="h-full transition-colors hover:border-primary/40">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-semibold text-text">
                      {cls.title}
                    </h2>
                    <p className="mt-0.5 truncate text-sm text-text-muted">
                      {cls.courseId?.title ?? 'Khóa học'}
                    </p>
                  </div>
                  <Badge variant={STATUS_VARIANTS[cls.status] ?? 'neutral'}>{STATUS_LABELS[cls.status] ?? cls.status}</Badge>
                </div>
                <p className="mt-3 text-xs text-text-muted">
                  {cls.roster?.total ?? 0} học viên · {cls.roster?.active ?? 0} đã kích hoạt
                </p>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Tạo lớp học mới"
        description="Chọn khóa học sẽ được dùng cho lớp này."
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>
              Hủy
            </Button>
            <Button onClick={handleCreate} disabled={saving}>
              {saving ? 'Đang tạo…' : 'Tạo lớp học'}
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <FormField label="Tên lớp học" required>
            {(props) => (
              <Input
                {...props}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Ví dụ: Toán 10A1 — HK1"
                maxLength={120}
              />
            )}
          </FormField>
          <FormField label="Khóa học" required>
            {() => (
              <Select
                value={form.courseId}
                onChange={(e) => setForm({ ...form, courseId: e.target.value })}
                placeholder="Chọn khóa học"
                options={courses.map((c) => ({
                  value: c._id,
                  label: c.title,
                }))}
              />
            )}
          </FormField>
          <FormField label="Mô tả" helper="Tùy chọn.">
            {(props) => (
              <Input
                {...props}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                maxLength={500}
              />
            )}
          </FormField>
        </div>
      </Modal>
    </div>
  );
}

export { STATUS_LABELS as CLASSROOM_STATUS_LABELS };
