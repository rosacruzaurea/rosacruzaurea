import { afterEach, expect, it, vi } from 'vitest';
import { detachCurrentDevice } from '../../src/push-device';

const originalWorker = Object.getOwnPropertyDescriptor(navigator, 'serviceWorker');
afterEach(() => {
  vi.unstubAllGlobals();
  if (originalWorker) Object.defineProperty(navigator, 'serviceWorker', originalWorker);
  else Reflect.deleteProperty(navigator, 'serviceWorker');
});
function setup(serverOk: boolean, browserOk: boolean) {
  vi.stubGlobal('isSecureContext', true); vi.stubGlobal('PushManager', function () {}); vi.stubGlobal('Notification', function () {});
  const unsubscribe = browserOk ? vi.fn().mockResolvedValue(true) : vi.fn().mockRejectedValue(new Error('browser offline'));
  Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: { getRegistration: async (url: string) => url.endsWith('/lembretes/') ? undefined : ({ scope: url, pushManager: { getSubscription: async () => ({ endpoint: 'https://fcm.googleapis.com/fcm/send/synthetic', unsubscribe }) } }) } });
  const fetch = serverOk ? vi.fn().mockResolvedValue(Response.json({success:true})) : vi.fn().mockRejectedValue(new Error('offline'));
  vi.stubGlobal('fetch', fetch);
  return { fetch, unsubscribe };
}
it('revokes at the browser even if server removal fails', async () => {
  const { fetch, unsubscribe } = setup(false, true);
  expect(await detachCurrentDevice()).toBe(true); expect(unsubscribe).toHaveBeenCalledOnce();
  expect(fetch.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal);
});
it('accepts server revocation when the browser unsubscribe fails', async () => {
  setup(true, false); expect(await detachCurrentDevice()).toBe(true);
});
it('reports failure when neither route can revoke instead of pretending to disable', async () => {
  setup(false, false); expect(await detachCurrentDevice()).toBe(false);
});

it('resolves project-root scope from the manifest and preserves legacy subscription lookup', async () => {
  setup(true, true);
  const {appRoot, currentSubscription} = await import('../../src/push-device');
  const manifest = document.createElement('link'); manifest.rel = 'manifest';
  manifest.href = 'https://example.test/staging/lembretes/manifest.webmanifest'; document.head.append(manifest);
  const sub = { endpoint: 'https://push.test/synthetic' };
  const lookup = vi.fn(async (url: string) => ({scope:url,pushManager:{getSubscription: async()=>url.endsWith('/lembretes/')?sub:null}}));
  Object.defineProperty(navigator,'serviceWorker',{configurable:true,value:{getRegistration:lookup}});
  try {
    expect(appRoot().href).toBe('https://example.test/staging/');
    expect(await currentSubscription()).toBe(sub);
    expect(lookup.mock.calls.map(call=>call[0])).toEqual(['https://example.test/staging/','https://example.test/staging/lembretes/']);
  } finally {manifest.remove();}
});

it('does not touch another application registration on the same origin', async () => {
  setup(true,true);
  const {currentSubscription} = await import('../../src/push-device');
  const getSubscription=vi.fn();
  Object.defineProperty(navigator,'serviceWorker',{configurable:true,value:{getRegistration:async()=>({scope:'https://other.test/',pushManager:{getSubscription}})}});
  expect(await currentSubscription()).toBeNull();expect(getSubscription).not.toHaveBeenCalled();
});
