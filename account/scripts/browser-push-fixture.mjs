import {calendar as syntheticCalendar} from '../tests/fixtures-calendar.ts';
/** UI-only fixture: synthetic origin, mocked API/PushManager, no permission prompt or real push. */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

if (!process.env.PLAYWRIGHT_MODULE || !process.env.CDP_URL) throw new Error('Use existing authorized Playwright/CDP tooling.');
const { chromium } = await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const browser = await chromium.connectOverCDP(process.env.CDP_URL);
const context = await browser.newContext({ viewport: { width: 1365, height: 1000 }, locale: 'pt-BR', serviceWorkers: 'block' });
const root = path.resolve('dist'), base = 'https://rosacruz-push.test';
const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
const publicKey = Buffer.from(await crypto.subtle.exportKey('raw', pair.publicKey)).toString('base64url');
const checks = [], errors = [], blocked = [];
const evidencePrefix = process.env.EVIDENCE_PREFIX ?? 'calendar';
if (!/^[a-z0-9-]+$/.test(evidencePrefix)) throw new Error('Invalid evidence prefix');
let preferences, subscribed, authenticated;
const calendar = syntheticCalendar;
const calendarView = { ...calendar, events: calendar.events.filter(e => e.status === 'active' && e.type !== 'break'), selected: null, reminderUnavailable: false };
fs.mkdirSync('evidence', { recursive: true });
const check = (ok, label) => { checks.push({ label, passed: Boolean(ok) }); if (!ok) throw new Error(label); };
await context.addInitScript(({ publicKey }) => {
  const state = window.__pushFixture = { requests: 0, denied: false, subscribed: false };
  const NotificationMock = function () {};
  NotificationMock.permission = 'default';
  NotificationMock.requestPermission = async () => { state.requests++; return NotificationMock.permission = state.denied ? 'denied' : 'granted'; };
  Object.defineProperty(window, 'Notification', { value: NotificationMock, configurable: true });
  Object.defineProperty(window, 'PushManager', { value: function () {}, configurable: true });
  const subscription = {
    endpoint: 'https://fcm.googleapis.com/fcm/send/browser-synthetic', options: { applicationServerKey: null },
    toJSON: () => ({ endpoint: subscription.endpoint, expirationTime: null, keys: { p256dh: publicKey, auth: 'AQEBAQEBAQEBAQEBAQEBAQ' } }),
    unsubscribe: async () => { state.subscribed = false; return true; },
  };
  const registration = { pushManager: {
    getSubscription: async () => state.subscribed ? subscription : null,
    subscribe: async () => { state.subscribed = true; return subscription; },
  } };
  Object.defineProperty(navigator, 'serviceWorker', { value: { getRegistration: async () => registration, register: async () => registration, ready: Promise.resolve(registration) }, configurable: true });
}, { publicKey });
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
await context.route('**/*', async route => {
  const url = new URL(route.request().url());
  if (url.origin !== base) { blocked.push(url.origin); return route.abort(); }
  if (url.pathname.startsWith('/api/')) {
    let status = 200, body = { success: true };
    if (url.pathname === '/api/me') { status = authenticated ? 200 : 401; body = authenticated ? { user: { id: 'fixture', name: 'Pessoa Teste', email: 'pessoa@example.test' } } : { message: 'Entre para continuar.' }; }
    else if (url.pathname === '/api/push/settings') body = { preferences, devices: subscribed ? 1 : 0, publicKey,
      integrationEmail: 'pessoa@example.test', schedule: { policies: calendar.policies, reminderTime: calendar.reminderTime, deliveryWindowMinutes: calendar.deliveryWindowMinutes } };
    else if (url.pathname === '/api/push/calendar') body = { ...calendarView, selected: url.searchParams.has('reminder')
      ? { event: calendar.events.find(e => e.id === '2027-12-17-conferencia'), purpose: 'attendance' } : null };
    else if (url.pathname === '/api/push/device') body = { subscribed };
    else if (url.pathname === '/api/push/preferences') preferences = route.request().postDataJSON();
    else if (url.pathname === '/api/push/subscribe') subscribed = true;
    else if (url.pathname === '/api/push/unsubscribe') subscribed = false;
    else if (url.pathname === '/api/auth/sign-out') authenticated = false;
    else { status = 404; body = {}; }
    return route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
  }
  const file = path.resolve(root, '.' + (url.pathname === '/' ? '/index.html' : url.pathname));
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) return route.fulfill({ status: 404, body: '' });
  return route.fulfill({ status: 200, contentType: mime[path.extname(file)] ?? 'application/octet-stream', body: fs.readFileSync(file) });
});

try {
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  for (const width of [1365, 390, 320]) {
    preferences = { services: false, events: false, meetings: false, conferenceRegistration: false, conferenceAttendance: false }; subscribed = false; authenticated = true;
    await page.setViewportSize({ width, height: 1000 }); await page.goto(base);
    await page.getByRole('button', { name: 'Ativar neste dispositivo' }).waitFor();
    await page.getByLabel('Serviços', { exact: true }).waitFor();
    check(await page.getByText(/entre 09:00 e 12:00 de Brasília, antes do início do evento/).count() === 5, `${width}px: morning window shown for all preferences`);
    check(!await page.getByLabel('Serviços', { exact: true }).isChecked() && !await page.getByLabel('Outros eventos', { exact: true }).isChecked(), `${width}px: opt-ins disabled initially`);
    check(await page.evaluate(() => window.__pushFixture.requests === 0), `${width}px: no permission prompt on mount`);
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}px: no horizontal overflow`);
    await page.getByLabel('Serviços', { exact: true }).check();
    await page.getByRole('button', { name: 'Salvar preferências' }).click();
    await page.getByText('Preferências salvas para todos os seus dispositivos.').waitFor();
    check(preferences.services && !preferences.events, `${width}px: independent preference persisted through API fixture`);
    await page.getByLabel('Conferências: inscrição', { exact: true }).check();
    await page.getByLabel('Reuniões', { exact: true }).check();
    await page.getByRole('button', { name: 'Salvar preferências' }).click();
    await page.getByText('Preferências salvas para todos os seus dispositivos.').waitFor();
    check(preferences.meetings && preferences.conferenceRegistration && !preferences.conferenceAttendance, `${width}px: granular meeting/conference preferences`);
    await page.getByLabel('Mês do calendário').selectOption('01');
    await page.getByText('Nenhum evento com data confirmada neste mês.').waitFor();
    check(await page.getByText('Nenhum evento com data confirmada neste mês.').isVisible(), `${width}px: empty month`);
    await page.getByLabel('Mês do calendário').selectOption('all');
    await page.getByLabel('Categoria do evento').selectOption('special');
    check(await page.locator('.calendar-event').count() === 6, `${width}px: six special events`);
    check(await page.locator('.event-category').count() === 6, `${width}px: special badges`);
    await page.getByLabel('Mês do calendário').selectOption('03');
    check(await page.locator('.calendar-event').count() === 1, `${width}px: category and month intersect`);
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}px: special filter has no horizontal overflow`);
    if (width === 1365 || width === 390) await page.screenshot({ path: `evidence/${evidencePrefix}-special-${width === 1365 ? 'desktop' : 'mobile'}.png`, fullPage: true });
    await page.getByLabel('Mês do calendário').selectOption('02');
    check(await page.getByText('Nenhum evento com data confirmada neste filtro.').isVisible(), `${width}px: special category empty state`);
    await page.getByLabel('Mês do calendário').selectOption('all');
    await page.getByLabel('Categoria do evento').selectOption('regular');
    check(await page.locator('.calendar-event').count() === 64 && await page.locator('.event-category').count() === 0, `${width}px: legacy regular events remain visible`);
    check(!preferences.events && !preferences.conferenceAttendance, `${width}px: filters never change reminder preferences`);
    await page.getByLabel('Categoria do evento').selectOption('all');
    await page.getByLabel('Mês do calendário').selectOption('12');
    await page.getByText('Programação da conferência', { exact: true }).click();
    check(await page.getByText('Dia 1, 15:00: Sexto Aspecto').isVisible(), `${width}px: conference program`);
    await page.getByRole('button', { name: 'Ativar neste dispositivo' }).click();
    await page.getByText('Notificações ativas neste dispositivo.', { exact: true }).waitFor();
    check(subscribed && await page.evaluate(() => window.__pushFixture.requests === 1), `${width}px: opt-in only after explicit click`);
    if (width === 1365 || width === 390) await page.screenshot({ path: `evidence/${evidencePrefix}-${width === 1365 ? 'desktop' : 'mobile'}.png`, fullPage: true });
    await page.getByRole('button', { name: 'Desativar neste dispositivo' }).click();
    await page.getByRole('status').filter({ hasText: 'Notificações desativadas neste dispositivo.' }).waitFor();
    check(!subscribed && !await page.evaluate(() => window.__pushFixture.subscribed), `${width}px: disable detaches server and browser`);
    await page.evaluate(() => { window.__pushFixture.denied = true; });
    await page.getByRole('button', { name: 'Ativar neste dispositivo' }).click();
    await page.getByRole('alert').waitFor();
    check((await page.getByRole('alert').innerText()).includes('Permissão não concedida') && !subscribed, `${width}px: denial gives actionable message and no false subscription`);
    await page.evaluate(() => { window.__pushFixture.denied = false; });
    await page.getByRole('button', { name: 'Ativar neste dispositivo' }).click();
    await page.getByText('Notificações ativas neste dispositivo.', { exact: true }).waitFor();
    await page.getByRole('button', { name: 'Sair da conta' }).click();
    await page.getByRole('heading', { name: 'Boas-vindas' }).waitFor();
    check(!subscribed && !await page.evaluate(() => window.__pushFixture.subscribed), `${width}px: logout revokes this device`);
    check(await page.evaluate(() => localStorage.length === 0 && sessionStorage.length === 0), `${width}px: no account/keys in browser storage`);
  }
  authenticated = true;
  await page.goto(`${base}/?reminder=12345678-1234-1234-1234-123456789abc`);
  await page.getByText('Lembrete para confirmar sua presença', { exact: true }).waitFor();
  check(await page.getByText(/Este lembrete não realiza nem confirma essas ações/).isVisible(), 'Reminder deep link explains external registration boundary');
  check(await page.getByRole('button', { name: 'Confirmar presença', exact: true }).count() === 0, 'No fake attendance confirmation');
  check(errors.length === 0, 'No JavaScript page errors'); check(blocked.length === 0, 'No third-party requests or real push sent');
} finally {
  await context.close(); await browser.close();
  fs.writeFileSync(`evidence/browser-${evidencePrefix}-fixture.json`, JSON.stringify({ scope: 'Synthetic in-memory UI fixture; API and PushManager mocked, SW blocked. NOT device delivery or real permission/installation proof.', checks, errors, blocked }, null, 2) + '\n');
  console.log(JSON.stringify({ passed: checks.filter(check => check.passed).length, total: checks.length, errors, blocked }));
}
