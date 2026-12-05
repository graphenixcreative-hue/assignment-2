// Runs the assignment test cases against the running server and
// writes the actual results to TEST_RESULTS.md.
const fs = require('fs');
const path = require('path');

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const email = `student${Date.now()}@university.edu`;
const password = 'Student123!';

async function call(url, { method = 'GET', body, cookie } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(BASE + url, {
    method, headers, redirect: 'manual',
    body: body ? JSON.stringify(body) : undefined
  });
  const text = await res.text();
  let data = {};
  try { data = JSON.parse(text); } catch { /* HTML or plain text */ }
  const setCookie = res.headers.get('set-cookie');
  return {
    status: res.status,
    data,
    location: res.headers.get('location'),
    cookie: setCookie ? setCookie.split(';')[0] : null
  };
}

const results = [];
function record(name, expected, actual, passed) {
  results.push({ name, expected, actual, status: passed ? 'Pass' : 'Fail' });
}
const describe = (r) =>
  `${r.status}${r.location ? ` redirect to ${r.location}` : ''}${r.data.message ? ` "${r.data.message}"` : ''}`;

async function main() {
  const account = { name: 'Test Student', email, password };
  // "role: admin" is sent on purpose to prove that it is ignored.
  const first = await call('/api/auth/register', { method: 'POST', body: { ...account, role: 'admin' } });
  if (first.status !== 201) throw new Error(`Setup registration failed: ${describe(first)}`);

  const duplicate = await call('/api/auth/register', { method: 'POST', body: account });
  record('Registration using an existing email', '409, registration rejected',
    describe(duplicate), duplicate.status === 409);

  const wrong = await call('/api/auth/login', { method: 'POST', body: { email, password: 'WrongPass1!' } });
  record('Login using an incorrect password', '401, no session cookie',
    `${describe(wrong)}, ${wrong.cookie ? 'cookie set' : 'no cookie'}`, wrong.status === 401 && !wrong.cookie);

  const page = await call('/dashboard');
  const me = await call('/api/me');
  record('Dashboard access without logging in', 'Page: 302 to /login. API: 401',
    `Page: ${describe(page)}. API: ${describe(me)}`,
    page.status === 302 && page.location === '/login' && me.status === 401);

  const login = await call('/api/auth/login', { method: 'POST', body: { email, password } });
  if (login.status !== 200 || !login.cookie) throw new Error(`Setup login failed: ${describe(login)}`);
  const cookie = login.cookie;

  const profile = await call('/api/me', { cookie });
  record('Public registration sending role "admin"', 'Account is created with role "user"',
    `${profile.status}, role "${profile.data.user && profile.data.user.role}"`,
    profile.status === 200 && profile.data.user.role === 'user');

  const adminApi = await call('/api/admin/users', { cookie });
  const adminPage = await call('/admin', { cookie });
  record('Administrator endpoint access by a regular user', '403 for both API and page',
    `API: ${describe(adminApi)}. Page: ${adminPage.status}`,
    adminApi.status === 403 && adminPage.status === 403);

  const out = await call('/api/auth/logout', { method: 'POST', cookie });
  // Reuse the old cookie to prove the session was destroyed on the server.
  const after = await call('/api/me', { cookie });
  const afterPage = await call('/dashboard', { cookie });
  record('Protected endpoint access after logout', 'API: 401. Page: 302 to /login',
    `Logout: ${out.status}. API: ${describe(after)}. Page: ${describe(afterPage)}`,
    out.status === 200 && after.status === 401 && afterPage.status === 302);

  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (ADMIN_EMAIL && ADMIN_PASSWORD) {
    const admin = await call('/api/auth/login', { method: 'POST', body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD } });
    const list = await call('/api/admin/users', { cookie: admin.cookie });
    const leaked = JSON.stringify(list.data).includes('passwordHash');
    record('Administrator endpoint access by an administrator', '200, user list without password hashes',
      `${list.status}, ${list.data.users ? list.data.users.length : 0} users, hashes ${leaked ? 'exposed' : 'not exposed'}`,
      list.status === 200 && !leaked);
  } else {
    console.log('ADMIN_EMAIL / ADMIN_PASSWORD not set: administrator test skipped.');
  }

  const cell = (s) => String(s).replace(/\|/g, '\\|');
  const table = [
    '# Test results', '', `Run on ${new Date().toString()}`, '',
    '| # | Test case | Expected result | Actual result | Status |',
    '|---|---|---|---|---|',
    ...results.map((r, i) => `| ${i + 1} | ${cell(r.name)} | ${cell(r.expected)} | ${cell(r.actual)} | ${r.status} |`)
  ].join('\n');
  fs.writeFileSync(path.join(__dirname, '..', 'TEST_RESULTS.md'), table + '\n');
  console.log(table);
  if (results.some((r) => r.status === 'Fail')) process.exitCode = 1;
}

try { require('dotenv').config(); } catch { /* dotenv is optional here */ }
main().catch((err) => {
  console.error(err.message, '- is the server running?');
  process.exit(1);
});
