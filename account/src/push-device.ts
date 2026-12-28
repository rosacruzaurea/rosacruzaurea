import { api } from './api';
import { decodeKey } from '../shared/push-input';

export function supportsPush(): boolean {
  return window.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

export function appRoot(): URL {
  const manifest = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
  return new URL('../', manifest?.href ?? new URL('./manifest.webmanifest', document.baseURI).href);
}

async function registrations(): Promise<ServiceWorkerRegistration[]> {
  const root = appRoot();
  const result: ServiceWorkerRegistration[] = [];
  for (const scope of [root, new URL('lembretes/', root)]) {
    const registration = await navigator.serviceWorker.getRegistration(scope.href);
    if (registration?.scope === scope.href && !result.includes(registration)) result.push(registration);
  }
  return result;
}

export async function currentSubscription(): Promise<PushSubscription | null> {
  if (!supportsPush()) return null;
  for (const registration of await registrations()) {
    const subscription = await registration.pushManager.getSubscription();
    if (subscription) return subscription;
  }
  return null;
}

async function bounded<T>(promise: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  return Promise.race([promise, new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('Notification operation timed out')), 3000);
  })]).finally(() => clearTimeout(timer));
}

export async function detachCurrentDevice(): Promise<boolean> {
  if (!supportsPush()) return true;
  let all: ServiceWorkerRegistration[];
  try { all = await bounded(registrations()); } catch { return false; }
  let success = true;
  for (const registration of all) {
    try {
      const subscription = await bounded(registration.pushManager.getSubscription());
      if (!subscription) continue;
      let serverRemoved = false;
      try { await api('/api/push/unsubscribe', { endpoint: subscription.endpoint }, AbortSignal.timeout(3000)); serverRemoved = true; } catch { /* Still revoke at the browser. */ }
      try { success = (await bounded(subscription.unsubscribe()) || serverRemoved) && success; }
      catch { success = serverRemoved && success; }
    } catch { success = false; }
  }
  return success;
}

export async function subscribeDevice(publicKey: string): Promise<void> {
  // Called directly from a button click, never on mount or on login.
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') throw new Error('Permissão não concedida. Você pode alterá-la nas configurações do navegador.');
  // Keep existing legacy push subscriptions; new devices use the site-wide worker.
  let registration: ServiceWorkerRegistration | undefined;
  for (const candidate of await bounded(registrations())) {
    if (await bounded(candidate.pushManager.getSubscription())) { registration = candidate; break; }
  }
  const root = appRoot();
  registration ??= await bounded(navigator.serviceWorker.register(new URL('sw.js', root), { scope: root.pathname, updateViaCache: 'none' }));
  if (!registration.active) {
    const worker = registration.installing ?? registration.waiting;
    if (!worker) throw new Error('Não foi possível preparar as notificações. Recarregue e tente novamente.');
    await bounded(new Promise<void>((resolve, reject) => {
      const check = () => {
        if (worker.state === 'activated' || worker.state === 'redundant') {
          worker.removeEventListener('statechange', check);
          worker.state === 'activated' ? resolve() : reject(new Error('Falha ao ativar notificações.'));
        }
      };
      worker.addEventListener('statechange', check); check();
    }));
  }
  let subscription = await registration.pushManager.getSubscription();
  const expected = decodeKey(publicKey);
  const previous = subscription?.options.applicationServerKey;
  if (subscription && previous && (previous.byteLength !== expected.length || new Uint8Array(previous).some((byte, index) => byte !== expected[index]))) {
    if (!await detachCurrentDevice()) throw new Error('Desative as notificações deste navegador antes de reativar.');
    subscription = null;
  }
  const created = !subscription;
  subscription ??= await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: expected });
  try { await api('/api/push/subscribe', subscription.toJSON()); }
  catch (error) {
    if (created) { try { await subscription.unsubscribe(); } catch { /* No backend subscription was accepted. */ } }
    throw error;
  }
}
