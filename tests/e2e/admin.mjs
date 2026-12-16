// Admin + instructor flow test against the deployed site.
// Run: node tests/e2e/admin.mjs [baseUrl]
import { chromium } from 'playwright';

const BASE = process.argv[2] || 'https://lms-ptit.onrender.com';
const CHROME = 'C:/Users/Legion/AppData/Local/ms-playwright/chromium-1259/chrome-win64/chrome.exe';
const EMAIL = process.env.ADMIN_EMAIL || 'aidolatoi1234@gmail.com';
const PASSWORD = process.env.ADMIN_PASSWORD || '20071423Huy!';

const results = [];
const record = (name, ok, detail = '') => {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`);
};

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
const page = await ctx.newPage();
page.setDefaultTimeout(45000);
const apiLog = [];
page.on('response', (r) => { if (r.url().includes('/api/')) apiLog.push(`${r.status()} ${r.request().method()} ${r.url()}`); });
page.on('pageerror', (e) => console.log('PAGEERROR:', e.message));

try {
  // ---------- login ----------
  await page.goto(BASE + '/login', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
  await page.locator('input[type="email"]').first().fill(EMAIL);
  await page.locator('input[type="password"]').first().fill(PASSWORD);
  await page.locator('button:has-text("Đăng nhập")').first().click();
  await page.waitForTimeout(6000);
  const loginApi = apiLog.filter((c) => c.includes('/api/auth/login'));
  record('Admin login', loginApi.some((c) => c.startsWith('2')) && !page.url().includes('/login'), `${page.url()} | ${loginApi.join(';')}`);

  // ---------- admin area ----------
  await page.goto(BASE + '/admin', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(4000);
  let text = await page.textContent('body');
  record('Admin dashboard', text.length > 200 && !page.url().includes('/login'), page.url());

  await page.goto(BASE + '/admin/users', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(4000);
  text = await page.textContent('body');
  record('Admin users page', text.length > 200, page.url());
  const usersApiFail = apiLog.filter((c) => c.includes('/api/admin/users') && /^4|^5/.test(c));
  record('Admin users API ok', usersApiFail.length === 0, usersApiFail.slice(0, 3).join(';'));

  await page.goto(BASE + '/admin/courses', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  record('Admin courses page', (await page.textContent('body')).length > 200);

  // ---------- instructor area ----------
  await page.goto(BASE + '/instructor', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(4000);
  text = await page.textContent('body');
  record('Instructor dashboard', text.length > 200 && !page.url().includes('/login'), page.url());

  // ---------- my courses ----------
  await page.goto(BASE + '/instructor/courses/new', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  text = await page.textContent('body');
  record('Course create page', text.length > 200, page.url());

  // check language select contains Tiếng Việt (new build may not be deployed yet — report either way)
  const langSelect = page.locator('select').filter({ has: page.locator('option') });
  const hasVi = await page.locator('option', { hasText: 'Tiếng Việt' }).count();
  record('Language select has Tiếng Việt', hasVi > 0, `options with vi: ${hasVi}`);

  await page.goto(BASE + '/instructor/classrooms', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(4000);
  text = await page.textContent('body');
  record('Classrooms page (admin sees all)', text.length > 200, page.url());

  // ---------- YouTube import modal repro ----------
  // find an existing course slug from /api/courses/mine via page fetch
  const mine = await page.evaluate(async () => {
    const token = localStorage.getItem('lms_token') || localStorage.getItem('token');
    const keys = Object.keys(localStorage);
    let t = null;
    for (const k of keys) { const v = localStorage.getItem(k); if (v && v.startsWith('eyJ')) { t = v.replace(/^"|"$/g, ''); break; } }
    const res = await fetch('/api/courses/mine', { headers: t ? { Authorization: 'Bearer ' + t } : {} });
    return res.json();
  });
  const courses = mine?.data ?? mine?.courses ?? mine?.items ?? [];
  record('API /courses/mine returns data', Array.isArray(courses), JSON.stringify(courses).slice(0, 120));

  if (courses.length > 0) {
    const slug = courses[0].slug;
    await page.goto(`${BASE}/instructor/courses/${courses[0]._id}/curriculum`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);
    text = await page.textContent('body');
    record('Curriculum builder loads', text.length > 200 && !text.includes('Đã xảy ra lỗi'), page.url());

    // open YouTube import modal
    const ytBtn = page.locator('button:has-text("YouTube"), button:has-text("Nhập YouTube"), [aria-label*="YouTube"]').first();
    if (await ytBtn.count()) {
      await ytBtn.click();
      await page.waitForTimeout(1500);
      const modalVisible = await page.locator('text=Chương đích').count();
      record('YouTube modal opens', modalVisible > 0);
      // check section select options
      const sel = page.locator('select').last();
      const optCount = await sel.locator('option').count();
      record('Section select populated', optCount > 0, `options=${optCount}`);
      // try selecting second option if exists
      if (optCount > 1) {
        await sel.selectOption({ index: 1 });
        const val = await sel.inputValue();
        record('Section selection sticks', !!val, `value=${val}`);
      }
      await page.screenshot({ path: 'tests/e2e/artifacts/youtube-modal.png', fullPage: false }).catch(() => {});
    } else {
      record('YouTube import button found', false, 'no button matched');
    }
  } else {
    record('Curriculum builder', false, 'no courses — skipped YouTube repro');
  }

  // console errors
  const errs = apiLog.filter((c) => /^5/.test(c));
  record('No 5xx API responses', errs.length === 0, errs.slice(0, 5).join(';'));
} catch (e) {
  record('Suite completed', false, 'EXCEPTION: ' + e.message.split('\n')[0]);
  await page.screenshot({ path: 'tests/e2e/artifacts/admin-fail.png' }).catch(() => {});
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n===== ${results.length - failed.length}/${results.length} passed =====`);
if (failed.length) failed.forEach((f) => console.log(' -', f.name, f.detail));
process.exit(failed.length ? 1 : 0);
