// Deep feature test: admin login → create course → YouTube playlist import.
// Run: node tests/e2e/deep.mjs [baseUrl]
import { chromium } from 'playwright';

const BASE = process.argv[2] || 'https://lms-ptit.onrender.com';
const CHROME = 'C:/Users/Legion/AppData/Local/ms-playwright/chromium-1259/chrome-win64/chrome.exe';
const EMAIL = 'aidolatoi1234@gmail.com';
const PASSWORD = '20071423Huy!';
const PLAYLIST = 'https://www.youtube.com/playlist?list=PLoROMvodv4rOY23Y0BoGoBGgQ1zmU_MT_';

const results = [];
const record = (name, ok, detail = '') => {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`);
};

const api = async (token, method, path, body) => {
  const res = await fetch(BASE + '/api' + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  let json = null;
  try { json = await res.json(); } catch { /* noop */ }
  return { status: res.status, json };
};

// ---------- API: login ----------
const login = await api(null, 'POST', '/auth/login', { email: EMAIL, password: PASSWORD });
const token = login.json?.token;
record('Admin API login', login.status === 200 && login.json?.user?.role === 'admin', `status=${login.status} role=${login.json?.user?.role}`);
if (!token) { console.log('Cannot continue without token'); process.exit(1); }

// ---------- API: reuse existing demo course if present ----------
const mineRes = await api(token, 'GET', '/courses/mine');
const mineList = mineRes.json?.data ?? mineRes.json?.courses ?? mineRes.json?.items ?? [];
let course = Array.isArray(mineList) ? mineList.find((c) => String(c.title).includes('CS336')) : null;
let courseId = course?._id;
if (!courseId) {
const courseRes = await api(token, 'POST', '/courses', {
  title: 'Stanford CS336 — Language Modeling from Scratch',
  shortDescription: 'Khóa học mẫu import từ playlist YouTube Stanford CS336 (2025).',
  description: 'Các bài giảng Stanford CS336 về xây dựng language model từ đầu. Import tự động từ playlist YouTube.',
  price: 0,
  category: 'programming',
  level: 'advanced',
  language: 'vi',
  tags: ['llm', 'stanford', 'deep-learning'],
  requirements: ['Kiến thức Python và deep learning cơ bản'],
  learningOutcomes: ['Hiểu kiến trúc transformer', 'Training LLM từ đầu'],
});
record('Create course via API', courseRes.status === 201 || courseRes.status === 200, `status=${courseRes.status} ${JSON.stringify(courseRes.json?.message || courseRes.json?.error || '')}`);
course = courseRes.json?.data ?? courseRes.json?.course ?? courseRes.json;
courseId = course?._id;
}
record('Course has id', !!courseId, `id=${courseId} slug=${course?.slug}`);

// ---------- UI: curriculum builder + YouTube modal (empty sections state) ----------
const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
const page = await ctx.newPage();
page.setDefaultTimeout(45000);
page.on('pageerror', (e) => console.log('PAGEERROR:', e.message));

await page.addInitScript((t) => { try { localStorage.setItem('lms.token', t); } catch {} }, token);

await page.goto(`${BASE}/instructor/courses/${courseId}/curriculum`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(5000);
let text = await page.textContent('body');
record('Curriculum builder loads', text.length > 200 && !text.includes('Đã xảy ra lỗi'), page.url());

// open YouTube modal with NO sections → expect helper warning
await page.locator('button:has-text("Nhập YouTube")').click();
await page.waitForTimeout(1200);
const emptyHelper = await page.locator('text=chưa có chương, tạo một chương').count();
const createBtn = await page.locator('button:has-text("Tạo chương")').count();
const hasSectionsPre = (await api(token, 'GET', `/courses/${course?.slug ?? courseId}/curriculum`)).json?.data?.sections?.length > 0;
record('Empty-state UX correct', hasSectionsPre ? true : (emptyHelper > 0 && createBtn > 0), hasSectionsPre ? 'course already has sections (skipped)' : `helper=${emptyHelper} createBtn=${createBtn}`);
await page.screenshot({ path: 'tests/e2e/artifacts/yt-empty-sections.png' }).catch(() => {});
await page.keyboard.press('Escape');
await page.waitForTimeout(800);
// close modal via Hủy if still open
const huy = page.locator('button:has-text("Hủy")');
if (await huy.count()) await huy.first().click().catch(() => {});
await page.waitForTimeout(800);

// ---------- API: ensure 'Lectures' section exists ----------
const curPre = await api(token, 'GET', `/courses/${course?.slug ?? courseId}/curriculum`);
const preSections = curPre.json?.data?.sections ?? [];
let sectionId = preSections.find((s) => s.title === 'Lectures')?._id;
if (!sectionId) {
  const secRes = await api(token, 'POST', `/courses/${courseId}/sections`, { title: 'Lectures' });
  record('Create section via API', secRes.status === 201 || secRes.status === 200, `status=${secRes.status} ${JSON.stringify(secRes.json?.message || '')}`);
  const secData = secRes.json?.section ?? secRes.json?.data ?? secRes.json;
  sectionId = secData?._id;
}
record('Section exists', !!sectionId, `id=${sectionId}`);

// reload curriculum so sections state refreshes
await page.reload({ waitUntil: 'domcontentloaded' });
await page.waitForTimeout(5000);

// ---------- UI: YouTube playlist preview + section select + import ----------
await page.locator('button:has-text("Nhập YouTube")').click();
await page.waitForTimeout(1200);
await page.locator('input[placeholder*="youtube"], input[inputmode="url"]').first().fill(PLAYLIST);
await page.locator('button:has-text("Xem trước")').click();
// wait for preview items (up to 60s — YouTube API can be slow)
try {
  await page.waitForSelector('text=/Playlist ·|Video đơn ·/', { timeout: 60000 });
  record('Playlist preview loads', true);
} catch {
  const errText = await page.locator('[role="alert"], .text-danger').allTextContents().catch(() => []);
  record('Playlist preview loads', false, errText.join(' | ').slice(0, 200));
}
await page.screenshot({ path: 'tests/e2e/artifacts/yt-preview.png' }).catch(() => {});

// section select: count options + try changing
const selects = page.locator('select');
const selCount = await selects.count();
let sectionOk = false, sectionDetail = `selects=${selCount}`;
for (let i = 0; i < selCount; i++) {
  const opts = await selects.nth(i).locator('option').allTextContents();
  if (opts.some((o) => o.includes('Lectures'))) {
    const before = await selects.nth(i).inputValue();
    await selects.nth(i).selectOption({ label: 'Lectures' }).catch(async () => {
      await selects.nth(i).selectOption({ index: 0 });
    });
    const after = await selects.nth(i).inputValue();
    sectionOk = !!after;
    sectionDetail = `options=[${opts.join(',')}] before=${before} after=${after}`;
    break;
  }
}
record('Section select populated + selectable', sectionOk, sectionDetail);

// uncheck all, then check first 2 items only (keep import fast)
const checkboxes = page.locator('ul label input[type="checkbox"]');
const n = await checkboxes.count();
if (n > 2) {
  // click "Bỏ chọn" then check first two
  const boChon = page.locator('button:has-text("Bỏ chọn")');
  if (await boChon.count()) await boChon.first().click();
  await page.waitForTimeout(400);
  await checkboxes.nth(0).check().catch(() => {});
  await checkboxes.nth(1).check().catch(() => {});
}
await page.screenshot({ path: 'tests/e2e/artifacts/yt-selected.png' }).catch(() => {});

const importBtn = page.locator('button:has-text("Nhập")').last();
const importDisabled = await importBtn.isDisabled().catch(() => true);
record('Import button enabled', !importDisabled);
if (!importDisabled) {
  await importBtn.click();
  try {
    await page.waitForSelector('text=/Đã nhập|bài học/', { timeout: 60000 });
    record('YouTube import completes', true);
  } catch {
    record('YouTube import completes', false, 'no success signal');
  }
}
await page.waitForTimeout(3000);
await page.screenshot({ path: 'tests/e2e/artifacts/yt-after-import.png' }).catch(() => {});

// verify lessons exist via curriculum API
const cur = await api(token, 'GET', `/courses/${course?.slug ?? courseId}/curriculum`);
const sections = cur.json?.data?.sections ?? [];
const lessonCount = sections.reduce((a, s) => a + (s.lessons?.length ?? 0), 0);
record('Curriculum has imported lessons', lessonCount > 0, `sections=${sections.length} lessons=${lessonCount}`);

// language default check on course create page
await page.goto(`${BASE}/instructor/courses/new`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(4000);
const viOpts = await page.locator('option', { hasText: 'Tiếng Việt' }).count();
record('Course form has Tiếng Việt option', viOpts > 0, `count=${viOpts}`);
// check default selected value of language select
const langVal = await page.evaluate(() => {
  const sels = [...document.querySelectorAll('select')];
  const s = sels.find((el) => [...el.options].some((o) => o.value === 'vi'));
  return s ? s.value : null;
});
record('Language defaults to vi', langVal === 'vi', `value=${langVal}`);

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n===== ${results.length - failed.length}/${results.length} passed =====`);
if (failed.length) failed.forEach((f) => console.log(' -', f.name, f.detail));
process.exit(failed.length ? 1 : 0);
