/**
 * `/styleguide` — visual catalogue of every UI primitive.
 *
 * This page is a "Storybook-lite" — gated to dev (`import.meta.env.DEV`)
 * by the route definition. It composes every primitive in every variant
 * so we can eyeball regressions during development without spinning up
 * a separate documentation site.
 *
 * Pages should never reach into this file; it exists purely as a manual
 * QA surface.
 */

import { useState } from 'react';
import {
  Accordion,
  Alert,
  Avatar,
  Badge,
  Banner,
  Breadcrumbs,
  Button,
  Card,
  Checkbox,
  ChipInput,
  ConfirmModal,
  Divider,
  Drawer,
  Dropdown,
  EmptyState,
  FormField,
  Icon,
  IconButton,
  Input,
  KBD,
  Modal,
  Pagination,
  Popover,
  ProgressBar,
  ProgressRing,
  Radio,
  Rating,
  RoleBadge,
  Select,
  Sheet,
  Skeleton,
  Slider,
  Spinner,
  Stat,
  StatusBadge,
  Tabs,
  Textarea,
  toast,
  Toggle,
  Tooltip,
} from '../../components/ui/index.js';
import { Logo, LogoMark } from '../../components/brand/index.js';

const Section = ({ title, children }) => (
  <section className="space-y-3">
    <h2 className="text-base font-semibold text-text border-b border-border pb-1.5">
      {title}
    </h2>
    <div className="flex flex-wrap items-start gap-3">{children}</div>
  </section>
);

export default function StyleGuidePage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [tab, setTab] = useState('overview');
  const [page, setPage] = useState(1);
  const [chips, setChips] = useState(['react', 'tailwind']);
  const [slider, setSlider] = useState(40);
  const [toggle, setToggle] = useState(true);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-10">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Logo />
          <span className="text-sm text-text-muted">Style guide · chỉ dành cho dev</span>
        </div>
        <Badge variant="warning">DEV</Badge>
      </header>

      <Section title="Thương hiệu">
        <Logo />
        <LogoMark size={48} />
      </Section>

      <Section title="Nút bấm">
        <Button variant="primary">Chính</Button>
        <Button variant="secondary">Phụ</Button>
        <Button variant="outline">Viền</Button>
        <Button variant="ghost">Mờ</Button>
        <Button variant="danger">Nguy hiểm</Button>
        <Button variant="link">Liên kết</Button>
        <Button loading>Đang tải</Button>
        <Button leftIcon={<Icon name="Plus" size={16} />}>Có icon</Button>
        <Button size="sm">Nhỏ</Button>
        <Button size="lg">Lớn</Button>
        <IconButton aria-label="Tìm kiếm">
          <Icon name="Search" size={18} />
        </IconButton>
      </Section>

      <Section title="Ô nhập">
        <div className="w-full grid gap-4 md:grid-cols-2">
          <FormField label="Email" helper="Chúng tôi sẽ không chia sẻ">
            {(p) => <Input placeholder="you@example.com" {...p} />}
          </FormField>
          <FormField label="Mật khẩu" required error="Mật khẩu quá ngắn">
            {(p) => <Input type="password" placeholder="••••••" {...p} />}
          </FormField>
          <FormField label="Giới thiệu">
            {(p) => (
              <Textarea
                autosize
                maxLength={140}
                showCounter
                placeholder="Giới thiệu về bạn…"
                {...p}
              />
            )}
          </FormField>
          <FormField label="Vai trò">
            {(p) => (
              <Select
                options={[
                  { value: 'student', label: 'Học viên' },
                  { value: 'instructor', label: 'Giảng viên' },
                ]}
                {...p}
              />
            )}
          </FormField>
          <FormField label="Thẻ">
            {() => <ChipInput value={chips} onChange={setChips} />}
          </FormField>
          <FormField label="Âm lượng">
            {() => (
              <Slider
                value={slider}
                onChange={setSlider}
                formatValue={(v) => `${v}%`}
              />
            )}
          </FormField>
        </div>
        <div className="flex items-center gap-6">
          <Checkbox label="Ghi nhớ tôi" />
          <Checkbox label="Không xác định" indeterminate />
          <Radio label="Lựa chọn A" name="demo" />
          <Radio label="Lựa chọn B" name="demo" defaultChecked />
          <Toggle
            checked={toggle}
            onChange={setToggle}
            label="Thông báo"
          />
        </div>
      </Section>

      <Section title="Huy hiệu & Avatar">
        <Badge>neutral</Badge>
        <Badge variant="primary">primary</Badge>
        <Badge variant="success">success</Badge>
        <Badge variant="warning">warning</Badge>
        <Badge variant="danger">danger</Badge>
        <Badge variant="info">info</Badge>
        <StatusBadge status="published" />
        <StatusBadge status="pending" />
        <StatusBadge status="rejected" />
        {/* `role` here is the React prop name on our `RoleBadge` component,
            not a real ARIA role attribute. jsx-a11y can't distinguish the
            two, so we silence it locally. */}
        {/* eslint-disable jsx-a11y/aria-role */}
        <RoleBadge role="student" />
        <RoleBadge role="instructor" />
        <RoleBadge role="admin" />
        {/* eslint-enable jsx-a11y/aria-role */}
        <Avatar name="Ada Lovelace" size="sm" />
        <Avatar name="Linus Torvalds" />
        <Avatar name="Grace Hopper" size="lg" ring />
      </Section>

      <Section title="Thẻ & Số liệu">
        <Card className="w-64">
          <h3 className="text-sm font-semibold text-text">Thẻ mặc định</h3>
          <p className="text-xs text-text-muted mt-1">
            Vùng chứa với khoảng đệm đồng nhất.
          </p>
        </Card>
        <Card interactive className="w-64">
          <h3 className="text-sm font-semibold text-text">Tương tác</h3>
          <p className="text-xs text-text-muted mt-1">Di chuột sẽ nâng thẻ lên.</p>
        </Card>
        <Stat label="Lượt đăng ký" value={1284} delta={12} hint="so với tuần trước" />
        <Stat label="Doanh thu" value={4820} delta={-3} format={(v) => `$${v}`} />
      </Section>

      <Section title="Phản hồi">
        <Spinner />
        <Spinner size="lg" label="Đang tải…" />
        <Skeleton width={200} height={16} />
        <Skeleton variant="circle" width={40} height={40} />
        <div className="w-64 space-y-3">
          <ProgressBar value={15} showLabel label="Đang xem" />
          <ProgressBar value={62} showLabel label="Đang học" />
          <ProgressBar value={100} showLabel label="Hoàn thành" />
          <ProgressBar indeterminate showLabel label="Đang đồng bộ" />
        </div>
        <ProgressRing value={72} />
        <Rating value={4.5} count={1284} />
      </Section>

      <Section title="Cảnh báo & Banner">
        <Alert variant="info" title="Thông tin">
          Bạn có thể thay đổi sau trong Cài đặt.
        </Alert>
        <Alert variant="success" title="Đã lưu">
          Hồ sơ của bạn đã được cập nhật.
        </Alert>
        <Alert variant="warning" title="Lưu ý">
          Bản dùng thử của bạn kết thúc sau 3 ngày.
        </Alert>
        <Alert variant="danger" title="Cần hành động" onDismiss={() => {}}>
          Chúng tôi không thể xác minh phương thức thanh toán của bạn.
        </Alert>
        <Banner variant="primary">
          Đã có phiên bản mới. Nhấn <KBD>R</KBD> để tải lại.
        </Banner>
      </Section>

      <Section title="Tooltip / KBD / Divider">
        <Tooltip content="Tìm kiếm">
          <IconButton aria-label="Tìm kiếm">
            <Icon name="Search" size={18} />
          </IconButton>
        </Tooltip>
        <KBD>⌘K</KBD>
        <KBD>Esc</KBD>
        <div className="w-full">
          <Divider label="HOẶC" />
        </div>
      </Section>

      <Section title="Breadcrumbs / Phân trang">
        <Breadcrumbs
          items={[
            { label: 'Trang chủ', to: '/' },
            { label: 'Khóa học', to: '/courses' },
            { label: 'React cơ bản' },
          ]}
        />
        <Pagination page={page} pageCount={12} onPageChange={setPage} />
      </Section>

      <Section title="Tabs / Accordion">
        <div className="w-full max-w-xl">
          <Tabs
            value={tab}
            onChange={setTab}
            items={[
              { id: 'overview', label: 'Tổng quan' },
              { id: 'curriculum', label: 'Chương trình' },
              { id: 'reviews', label: 'Đánh giá' },
            ]}
          >
            <p className="text-sm text-text-muted">
              Tab đang mở: <strong>{tab}</strong>
            </p>
          </Tabs>
        </div>
        <div className="w-full max-w-xl">
          <Accordion
            defaultOpen="s1"
            items={[
              {
                id: 's1',
                title: 'Chương 1 — Bắt đầu',
                meta: '3 bài học',
                content: 'Giới thiệu nền tảng, cài đặt môi trường.',
              },
              {
                id: 's2',
                title: 'Chương 2 — Thành phần',
                meta: '5 bài học',
                content: 'Khối xây dựng của giao diện.',
              },
            ]}
          />
        </div>
      </Section>

      <Section title="Lớp phủ">
        <Button onClick={() => setModalOpen(true)}>Mở Modal</Button>
        <Button variant="danger" onClick={() => setConfirmOpen(true)}>
          Xác nhận nguy hiểm
        </Button>
        <Button variant="secondary" onClick={() => setDrawerOpen(true)}>
          Mở Drawer
        </Button>
        <Button variant="secondary" onClick={() => setSheetOpen(true)}>
          Mở Sheet
        </Button>
        <Popover
          open={popoverOpen}
          onOpenChange={setPopoverOpen}
          trigger={<Button variant="outline">Mở Popover</Button>}
        >
          <div className="p-3 text-sm">Xin chào từ popover.</div>
        </Popover>
        <Dropdown
          trigger={<Button variant="outline">Menu</Button>}
          items={[
            { id: 'a', label: 'Hồ sơ', icon: 'User' },
            { id: 'b', label: 'Cài đặt', icon: 'Settings', shortcut: '⌘,' },
            { id: 'sep', separator: true },
            { id: 'c', label: 'Đăng xuất', icon: 'LogOut', danger: true },
          ]}
        />
      </Section>

      <Section title="Toast">
        <Button onClick={() => toast.success('Đã lưu!')}>Thành công</Button>
        <Button onClick={() => toast.error('Có lỗi xảy ra.')}>Lỗi</Button>
        <Button onClick={() => toast.info('Lưu ý.')}>Thông tin</Button>
        <Button
          onClick={() =>
            toast.promise(new Promise((res) => setTimeout(res, 1500)), {
              loading: 'Đang lưu…',
              success: 'Đã lưu',
              error: 'Thất bại',
            })
          }
        >
          Promise
        </Button>
      </Section>

      <Section title="Trạng thái trống">
        <div className="w-full">
          <EmptyState
            icon="Search"
            title="Không có kết quả"
            description="Hãy thử từ khóa khác hoặc xóa bộ lọc."
            action={<Button variant="secondary">Xóa bộ lọc</Button>}
          />
        </div>
      </Section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Tiêu đề modal"
        description="Mô tả ngắn đặt ở đây."
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Hủy
            </Button>
            <Button onClick={() => setModalOpen(false)}>Lưu</Button>
          </>
        }
      >
        <p className="text-sm text-text-muted">
          Nội dung thân modal. Focus bị khóa bên trong, cuộn bị khóa,
          và nhấn Esc để đóng.
        </p>
      </Modal>

      <ConfirmModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => setConfirmOpen(false)}
        title="Xóa khóa học này?"
        description="Thao tác này không thể hoàn tác. Mọi lượt đăng ký sẽ bị xóa."
        confirmLabel="Xóa"
        danger
      />

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Bộ lọc"
      >
        <p className="text-sm text-text-muted">Nội dung drawer…</p>
      </Drawer>

      <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Thao tác">
        <p className="text-sm text-text-muted">Nội dung bottom sheet…</p>
      </Sheet>
    </div>
  );
}
