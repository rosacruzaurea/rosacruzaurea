import {calendar as syntheticCalendar} from '../tests/fixtures-calendar.ts';
/** Offline UI fixture only. Does not connect the browser to local/private endpoints. */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

if (!process.env.PLAYWRIGHT_MODULE || !process.env.CDP_URL) throw new Error('Use existing authorized Playwright/CDP tooling.');
const { chromium } = await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const browser = await chromium.connectOverCDP(process.env.CDP_URL);
const context = await browser.newContext({ viewport: { width: 1365, height: 900 }, locale: 'pt-BR', serviceWorkers: 'block' });
const root = path.resolve('dist');
const base = 'https://rosacruz-pwa.test';
const checks = [], errors = [], blocked = [];
const realTurnstile = process.env.REAL_TURNSTILE === '1';
const user = { id: 'synthetic-user', name: 'Pessoa Teste', email: 'pessoa@example.test' };
let authenticated = false;
let verified = false;
const defaults = { services: false, events: false, meetings: false, conferenceRegistration: false, conferenceAttendance: false };
const { year, timeZone, policies, reminderTime, deliveryWindowMinutes } = syntheticCalendar;
const schedule = { policies, reminderTime, deliveryWindowMinutes };
let preferences = { ...defaults };
fs.mkdirSync('evidence', { recursive: true });
const check = (ok, label) => { checks.push({ label, passed: Boolean(ok) }); if (!ok) throw new Error(label); };
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
await context.route('**/*', async (route) => {
  const url = new URL(route.request().url());
  if (realTurnstile && url.origin === 'https://challenges.cloudflare.com') return route.continue();
  if (url.origin === 'https://challenges.cloudflare.com' && url.pathname === '/turnstile/v0/api.js') {
    // Explicit external-widget fixture, NOT a real Cloudflare browser challenge.
    return route.fulfill({ contentType: 'application/javascript', body: `window.turnstile = { render(el, opts) { const widget = document.createElement('p'); widget.textContent = 'Verificação de segurança · fixture'; el.appendChild(widget); queueMicrotask(() => opts.callback('XXXX.DUMMY.TOKEN.XXXX')); return 'fixture'; }, remove() {} };` });
  }
  if (url.origin !== base) { blocked.push(url.origin); return route.abort(); }
  if (url.pathname.startsWith('/api/')) {
    let status = 200, body = {};
    if (url.pathname === '/api/config') body = { apiVersion: 1, authEnabled: true, turnstileSiteKey: '1x00000000000000000000AA' };
    else if (url.pathname === '/api/auth/sign-up/email' || url.pathname === '/api/auth/send-verification-email') body = { success: true };
    else if (url.pathname === '/api/auth/verify-email') { verified = true; body = { success: true }; }
    else if (url.pathname === '/api/me') { status = authenticated ? 200 : 401; body = authenticated ? { user } : { message: 'Entre para continuar.' }; }
    else if (url.pathname === '/api/auth/sign-out') { authenticated = false; body = { success: true }; }
    else if (url.pathname === '/api/auth/sign-in/email' && route.request().postDataJSON()?.password === 'Senha errada de teste!') { status = 401; body = { message: 'Email ou senha inválidos.' }; }
    else if (url.pathname === '/api/push/settings' && authenticated) body = { preferences, devices: 0, publicKey: null, integrationEmail: user.email, schedule };
    else if (url.pathname === '/api/push/calendar' && authenticated) body = { year, timeZone, ...schedule, events: [], programs: [], selected: null, reminderUnavailable: false };
    else if (url.pathname === '/api/push/preferences' && authenticated) { preferences = route.request().postDataJSON(); body = { success: true }; }
    else if (!verified) { status = 401; body = { message: 'Email ainda não confirmado.' }; }
    else if (url.pathname === '/api/auth/sign-in/email') { authenticated = true; body = { user }; }
    else { status = 404; body = { message: 'Rota não simulada.' }; }
    return route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
  }
  const file = path.resolve(root, '.' + (['/', '/confirmar-email'].includes(url.pathname) ? '/index.html' : url.pathname));
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) return route.fulfill({ status: 404, body: '' });
  return route.fulfill({ status: 200, contentType: mime[path.extname(file)] ?? 'application/octet-stream', body: fs.readFileSync(file) });
});

try {
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  for (const width of [1365, 390, 320]) {
    authenticated = false; verified = false; preferences = { ...defaults };
    await page.setViewportSize({ width, height: 900 });
    await page.goto(base);
    await page.getByRole('heading', { name: 'Boas-vindas' }).waitFor();
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Login ${width}px: no horizontal overflow`);
    if (width === 1365) await page.screenshot({ path: 'evidence/login-desktop.png', fullPage: true });
    await page.getByRole('button', { name: 'Criar conta' }).click();
    await page.getByLabel('Nome', { exact: true }).fill(user.name);
    await page.getByLabel('Email', { exact: true }).fill(user.email);
    await page.getByLabel('Senha', { exact: true }).fill('Uma senha ficticia longa!');
    check(await page.getByLabel('Senha', { exact: true }).getAttribute('autocomplete') === 'new-password', 'Registration uses password manager hint');
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Registration ${width}px: no horizontal overflow`);
    await page.waitForFunction(() => [...document.querySelectorAll('button')].some(button => button.textContent === 'Criar conta' && button.type === 'submit' && !button.disabled));
    if (width === 390) await page.screenshot({ path: 'evidence/cadastro-mobile.png', fullPage: true });
    await page.getByRole('button', { name: 'Criar conta' }).click();
    await page.getByRole('heading', { name: 'Confira seu email' }).waitFor();
    check(await page.getByRole('button', { name: 'Sair da conta' }).count() === 0, `Registration ${width}px: no authenticated access`);
    await page.waitForFunction(() => [...document.querySelectorAll('button')].some(button => button.textContent === 'Reenviar email' && !button.disabled));
    if (width === 390) await page.screenshot({ path: 'evidence/email-pendente-mobile.png', fullPage: true });
    await page.getByRole('button', { name: 'Reenviar email' }).click();
    await page.goto(base + '/?confirmar-email#token=synthetic-test-token');
    await page.getByRole('button', { name: 'Confirmar email' }).waitFor();
    check((await page.evaluate(() => location.hash)) === '', `Confirm ${width}px: no token in history`);
    check(!verified, `Confirm ${width}px: explicit click required`);
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Confirm ${width}px: no overflow`);
    await page.getByRole('button', { name: 'Confirmar email' }).click();
    await page.getByRole('heading', { name: 'Email confirmado' }).waitFor();
    if (width === 1365) await page.screenshot({ path: 'evidence/email-confirmado-desktop.png', fullPage: true });
    await page.getByRole('link', { name: 'Entrar na conta' }).click();
    await page.getByRole('heading', { name: 'Boas-vindas' }).waitFor();
    await page.getByLabel('Email', { exact: true }).fill(user.email);
    await page.getByLabel('Senha', { exact: true }).fill('Uma senha ficticia longa!');
    await page.getByRole('button', { name: 'Entrar', exact: true }).click();
    await page.getByRole('heading', { name: 'Olá, Pessoa Teste.' }).waitFor();
    check(await page.getByText(user.email, { exact: true }).isVisible(), `Login ${width}px: verified fixture UI`);
    await page.getByRole('heading', { name: 'Calendário nacional ' + year }).waitFor();
    await page.getByLabel('Serviços', { exact: true }).waitFor();
    check(!await page.getByLabel('Serviços', { exact: true }).isChecked(), `Push ${width}px: initially disabled after verified login`);
    await page.getByLabel('Serviços', { exact: true }).check();
    await page.getByRole('button', { name: 'Salvar preferências' }).click();
    await page.getByText('Preferências salvas para todos os seus dispositivos.').waitFor();
    check(preferences.services && !preferences.events, `Push ${width}px: preferences saved after email/login journey`);
    if (width === 1365) await page.screenshot({ path: 'evidence/conta-desktop.png', fullPage: true });
    await page.getByRole('button', { name: 'Sair da conta' }).click();
    await page.getByRole('heading', { name: 'Boas-vindas' }).waitFor();
    check(await page.getByLabel('Senha', { exact: true }).inputValue() === '', `Logout ${width}px: password field empty`);
  }
  await page.getByLabel('Email', { exact: true }).fill(user.email);
  await page.getByLabel('Senha', { exact: true }).fill('Senha errada de teste!');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await page.getByRole('alert').waitFor();
  check((await page.getByRole('alert').innerText()).includes('inválidos'), 'Invalid credentials show an accessible error');
  check(await page.getByRole('button', { name: 'Sair da conta' }).count() === 0, 'No false login on error');
  check(await page.evaluate(() => localStorage.length === 0 && sessionStorage.length === 0), 'No identity or tokens stored in browser storage');
  await page.goto(base + '/offline.html');
  check(await page.getByRole('heading', { name: 'Você está sem conexão.' }).isVisible(), 'Public offline fallback renders');
  check(blocked.length === 0, 'No unapproved network requests; only the allowed Turnstile host');
  check(errors.length === 0, 'No page JavaScript errors');
} finally {
  await context.close(); await browser.close();
  fs.writeFileSync('evidence/browser-fixture.json', JSON.stringify({ scope: realTurnstile ? 'In-memory application assets + mocked auth API, REAL Cloudflare SDK with official dummy sitekey; NOT backend E2E or production bot-detection proof' : 'Offline in-memory fixture with mocked API AND Turnstile SDK, blocked service workers; NOT real HTTP/E2E, Cloudflare challenge or installability proof', checks, errors, blocked }, null, 2) + '\n');
  console.log(JSON.stringify({ passed: checks.filter(x => x.passed).length, total: checks.length, errors, blocked }));
}
