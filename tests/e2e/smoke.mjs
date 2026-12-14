// Playwright smoke + feature test suite for the deployed LMS.
// Run: node tests/e2e/smoke.mjs [baseUrl]
import { chromium } from 'playwright';

const BASE = process.argv[2] || 'https://lms-ptit.onrender.com';
const CHROME = 'C:/Users/Legion/AppData/Local/ms-playwright/chromium-1259/chrome-win64/chrome.exe';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'aidolatoi1234@gmail.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const STUDENT_EMAIL = `pwtest_${Date.now()}@example.com`;
const STUDENT_PASSWORD = 'Test1234';

const results = [];
const record = (name, ok, detail = '') => {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`);
};

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
const page = await ctx.newPage();
page.setDefaultTimeout(30000);

const consoleErrors = [];
page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
page.on('pageerror', (e) => consoleErrors.push('PAGEERROR: ' + e.message));

const apiCalls = [];
page.on('response', (r) => { if (r.url().includes('/api/')) apiCalls.push(`${r.status()} ${r.url()}`); });

try {
  // ---------- 1. Public pages ----------
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
  const bodyText = await page.textContent('body');
  record('Homepage loads (SPA, not API welcome page)', !bodyText.includes('Lumen LMS API') && bodyText.length > 200);
  record('No author branding on homepage', !/serkanbayraktar|Serkanbyx|hello@lumen\.lms/i.test(bodyText));

  await page.goto(BASE + '/courses', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  record('Catalog page loads', page.url().includes('/courses') && (await page.textContent('body')).length > 100);

  await page.goto(BASE + '/teach', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  record('Become-instructor page loads', (await page.textContent('body')).includes('giảng viên'));

  // removed legal pages should 404/redirect to NotFound
  await page.goto(BASE + '/terms', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  const termsText = await page.textContent('body');
  record('Terms page removed', !/Điều khoản dịch vụ|Terms of Service/i.test(termsText));
  await page.goto(BASE + '/privacy', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  const privText = await page.textContent('body');
  record('Privacy page removed', !/Chính sách quyền riêng tư|Privacy Policy/i.test(privText));

  await page.goto(BASE + '/api-docs', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  const docsText = await page.textContent('body');
  record('API docs load', docsText.includes('Lumen LMS API') || docsText.includes('Swagger'));
  record('API docs no author credit', !/Serkanby|serkanbayraktar/i.test(docsText));

  await page.goto(BASE + '/api/health', { waitUntil: 'domcontentloaded' });
  const health = await page.textContent('body');
  record('API health', health.includes('ok') || health.includes('healthy'));

  // ---------- 2. Register ----------
  await page.goto(BASE + '/register', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  const regText = await page.textContent('body');
  record('Register page loads without terms checkbox', !regText.includes('Điều khoản dịch vụ'));

  // fill form
  const nameInput = page.locator('input[autocomplete="name"]').first();
  const emailInput = page.locator('input[type="email"], input[name="email"]').first();
  const passInputs = page.locator('input[type="password"]');
  await nameInput.fill('PW Test Student');
  await emailInput.fill(STUDENT_EMAIL);
  await passInputs.nth(0).fill(STUDENT_PASSWORD);
  await passInputs.nth(1).fill(STUDENT_PASSWORD);
  await page.locator('button:has-text("Tạo tài khoản")').click();
  await page.waitForTimeout(4000);
  const afterReg = await page.textContent('body');
  const regOk = !afterReg.includes('đã tồn tại') && !afterReg.includes('already exists');
  record('Register submits without error', regOk, page.url());
  const regApiFail = apiCalls.filter((c) => c.includes('/api/auth/register') && !c.startsWith('2'));
  record('Register API 2xx', regApiFail.length === 0, regApiFail.join('; '));

  // ---------- 3. Login (new student, fresh context — register auto-logs in) ----------
  const ctxStudent = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const pStudent = await ctxStudent.newPage();
  pStudent.setDefaultTimeout(30000);
  const studentApi = [];
  pStudent.on('response', (r) => { if (r.url().includes('/api/')) studentApi.push(`${r.status()} ${r.url()}`); });
  await pStudent.goto(BASE + '/login', { waitUntil: 'domcontentloaded' });
  await pStudent.waitForTimeout(2500);
  await pStudent.locator('input[type="email"]').first().fill(STUDENT_EMAIL);
  await pStudent.locator('input[type="password"]').first().fill(STUDENT_PASSWORD);
  await pStudent.locator('button:has-text("Đăng nhập")').first().click();
  await pStudent.waitForTimeout(5000);
  const loginApi = studentApi.filter((c) => c.includes('/api/auth/login'));
  record('Student login API 2xx', loginApi.some((c) => c.startsWith('2')), loginApi.join('; '));
  record('Login redirects to app', !pStudent.url().includes('/login'), pStudent.url());

  // student dashboard sanity
  await pStudent.goto(BASE + '/dashboard', { waitUntil: 'domcontentloaded' });
  await pStudent.waitForTimeout(3000);
  const dashText = await pStudent.textContent('body');
  record('Student dashboard loads', dashText.length > 200 && !pStudent.url().includes('/login'), pStudent.url());
  await ctxStudent.close();

  // ---------- 4. Admin login ----------
  if (ADMIN_PASSWORD) {
    const ctx2 = await browser.newContext({ viewport: { width: 1366, height: 900 } });
    const p2 = await ctx2.newPage();
    p2.setDefaultTimeout(30000);
    const adminApi = [];
    p2.on('response', (r) => { if (r.url().includes('/api/')) adminApi.push(`${r.status()} ${r.url()}`); });
    await p2.goto(BASE + '/login', { waitUntil: 'domcontentloaded' });
    await p2.waitForTimeout(1500);
    await p2.locator('input[type="email"], input[name="email"]').first().fill(ADMIN_EMAIL);
    await p2.locator('input[type="password"]').first().fill(ADMIN_PASSWORD);
    await p2.locator('button:has-text("Đăng nhập")').first().click();
    await p2.waitForTimeout(4000);
    const adminLogin = adminApi.filter((c) => c.includes('/api/auth/login'));
    record('Admin login API 2xx', adminLogin.some((c) => c.startsWith('2')), adminLogin.join('; '));

    // admin dashboard
    await p2.goto(BASE + '/admin', { waitUntil: 'domcontentloaded' });
    await p2.waitForTimeout(3000);
    const adminText = await p2.textContent('body');
    record('Admin dashboard loads', adminText.length > 200 && !p2.url().includes('/login'), p2.url());
    const adminApiFail = adminApi.filter((c) => c.includes('/api/admin') && c.startsWith('4'));
    record('Admin API endpoints accessible', adminApiFail.length === 0, adminApiFail.slice(0, 3).join('; '));

    // classrooms page (ASC)
    await p2.goto(BASE + '/instructor/classrooms', { waitUntil: 'domcontentloaded' });
    await p2.waitForTimeout(3000);
    const clsText = await p2.textContent('body');
    record('Classrooms page loads', clsText.length > 100, p2.url());
    await ctx2.close();
  } else {
    record('Admin login', false, 'ADMIN_PASSWORD env not set — skipped');
  }

  // ---------- 5. Footer check on a public page ----------
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  const footerText = await page.locator('footer').textContent().catch(() => '');
  record('Footer has no social/legal/contact links',
    !/serkanbayraktar|github\.com\/Serkanbyx|Điều khoản|Quyền riêng tư|@/.test(footerText || ''));

  // ---------- 6. Console errors summary ----------
  const realErrors = consoleErrors.filter((e) => !/favicon|net::|ResizeObserver|Third-party cookie|Download the React DevTools/i.test(e));
  record('No critical console errors', realErrors.length === 0, realErrors.slice(0, 3).join(' | '));
} catch (e) {
  record('Suite completed', false, 'EXCEPTION: ' + e.message);
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n===== ${results.length - failed.length}/${results.length} passed =====`);
if (failed.length) { console.log('FAILED:'); failed.forEach((f) => console.log(' -', f.name, f.detail)); }
process.exit(failed.length ? 1 : 0);
