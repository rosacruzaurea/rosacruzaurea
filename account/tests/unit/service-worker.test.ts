// Test the actual service-worker script without mocking a browser network proof.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { expect, it, vi } from 'vitest';

it('never intercepts private API traffic, POST requests or cross-origin requests', () => {
  const listeners = new Map<string, (event: unknown) => void>();
  const fetch = vi.fn();
  runInNewContext(readFileSync('public/sw.js', 'utf8'), { URL,
    self: { registration: {scope: 'https://pwa.example.test/lembretes/'}, location: new URL('https://pwa.example.test/lembretes/sw.js'), addEventListener: (name: string, fn: (event: unknown) => void) => listeners.set(name, fn) },
    fetch, caches: {},
  });
  for (const request of [
    { url: 'https://pwa.example.test/api/me', method: 'GET', mode: 'navigate' },
    { url: 'https://pwa.example.test/api/auth/sign-in/email', method: 'POST' },
    { url: 'https://other.example.test/offline.css', method: 'GET' },
  ]) {
    const respondWith = vi.fn(); listeners.get('fetch')!({ request, respondWith });
    expect(respondWith).not.toHaveBeenCalled();
  }
  expect(fetch).not.toHaveBeenCalled();
});

it('precaches only the public fallback and static public assets', async () => {
  const listeners = new Map<string, (event: unknown) => void>();
  const addAll = vi.fn().mockResolvedValue(undefined);
  runInNewContext(readFileSync('public/sw.js', 'utf8'), { URL,
    self: { location: new URL('https://pwa.example.test/lembretes/sw.js'), registration: {scope: 'https://pwa.example.test/lembretes/'}, addEventListener: (name: string, fn: (event: unknown) => void) => listeners.set(name, fn), skipWaiting: vi.fn() },
    caches: { open: vi.fn().mockResolvedValue({ addAll }) },
  });
  let done: Promise<unknown> | undefined;
  listeners.get('install')!({ waitUntil: (promise: Promise<unknown>) => { done = promise; } });
  await done;
  expect(addAll).toHaveBeenCalledWith(['/lembretes/offline.html', '/lembretes/offline.css', '/lembretes/icons/rc-logo-192.png']);
});
it('shows only generic text even with hostile/private push content', async () => {
  const listeners = new Map<string, (event: unknown) => void>();
  const showNotification = vi.fn().mockResolvedValue(undefined);
  runInNewContext(readFileSync('public/sw.js', 'utf8'), { URL, self: { location: new URL('https://pwa.example.test/lembretes/sw.js'), addEventListener: (name: string, fn: (event: unknown) => void) => listeners.set(name, fn), registration: { scope: 'https://pwa.example.test/lembretes/', showNotification } } });
  for (const data of [{ json: () => ({ title: 'Sensitive title', body: 'private@example.test', url: 'https://evil.test', eventId: 'not-valid' }) }, { json: () => { throw new Error('bad'); } }, undefined]) {
    let done: Promise<unknown> | undefined;
    listeners.get('push')!({ data, waitUntil: (p: Promise<unknown>) => { done = p; } });
    await done;
  }
  expect(showNotification).toHaveBeenCalledTimes(3);
  for (const [title, options] of showNotification.mock.calls) {
    expect(title).toBe('Lembrete'); expect(options.body).toBe('Abra o aplicativo para conferir um evento.');
    expect(options.data.url).toBe('/lembretes/'); expect(JSON.stringify(options)).not.toContain('private@example.test');
  }
});

it('notification click focuses a same-origin window, ignoring a supplied hostile URL', async () => {
  const listeners = new Map<string, (event: unknown) => void>();
  const local = { url: 'https://pwa.example.test/account', navigate: vi.fn(), focus: vi.fn() };
  const foreign = { url: 'https://evil.test/', navigate: vi.fn(), focus: vi.fn() };
  const openWindow = vi.fn();
  runInNewContext(readFileSync('public/sw.js', 'utf8'), { URL, self: { registration: {scope: 'https://pwa.example.test/lembretes/'}, location: new URL('https://pwa.example.test/lembretes/sw.js'), addEventListener: (name: string, fn: (event: unknown) => void) => listeners.set(name, fn), clients: { matchAll: async () => [foreign, local], openWindow } } });
  let done: Promise<unknown> | undefined;
  const close = vi.fn();
  listeners.get('notificationclick')!({ notification: { close, data: { url: 'https://evil.test' } }, waitUntil: (p: Promise<unknown>) => { done = p; } });
  await done;
  expect(close).toHaveBeenCalled(); expect(local.navigate).toHaveBeenCalledWith('https://pwa.example.test/lembretes/');
  expect(local.focus).toHaveBeenCalled(); expect(foreign.focus).not.toHaveBeenCalled(); expect(openWindow).not.toHaveBeenCalled();
});

it('notification click carries only a validated opaque reminder ID, never an external URL', async () => {
  const listeners = new Map<string, (event: unknown) => void>();
  const openWindow = vi.fn();
  runInNewContext(readFileSync('public/sw.js', 'utf8'), { URL, self: { registration: {scope: 'https://pwa.example.test/lembretes/'},
    location: new URL('https://pwa.example.test/lembretes/sw.js'),
    addEventListener: (name: string, fn: (event: unknown) => void) => listeners.set(name, fn),
    clients: { matchAll: async () => [], openWindow },
  } });
  let done: Promise<unknown> | undefined;
  const id = '12345678-1234-1234-1234-123456789abc';
  listeners.get('notificationclick')!({ notification: { close() {}, data: { eventId: id, url: 'https://evil.test' } }, waitUntil: (p: Promise<unknown>) => { done = p; } });
  await done;
  expect(openWindow).toHaveBeenCalledWith(`https://pwa.example.test/lembretes/?reminder=${id}`);
});

it('preserves existing caches during the scope migration',async()=>{
 const listeners=new Map<string,(event:unknown)=>void>(),remove=vi.fn().mockResolvedValue(true),claim=vi.fn();
 runInNewContext(readFileSync('public/sw.js','utf8'),{URL,self:{location:new URL('https://pwa.example.test/lembretes/sw.js'),registration:{scope:'https://pwa.example.test/lembretes/'},addEventListener:(name:string,fn:(event:unknown)=>void)=>listeners.set(name,fn),clients:{claim}},caches:{keys:async()=>['rosacruz-public-v2-/lembretes/','rosacruz-public-v2-/other/','rosacruz-public-v3-/lembretes/','unrelated'],delete:remove}});
 let done:Promise<unknown>|undefined;listeners.get('activate')!({waitUntil:(p:Promise<unknown>)=>{done=p;}});await done;
 expect(remove).not.toHaveBeenCalled();expect(claim).toHaveBeenCalledTimes(1);
});
