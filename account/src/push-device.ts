import { api } from './api';
import { decodeKey } from '../shared/push-input';

export function supportsPush(): boolean {
  return window.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

export async function currentSubscription(): Promise<PushSubscription | null> {
  if (!supportsPush()) return null;
  const registration = await navigator.serviceWorker.getRegistration('/');
  return await registration?.pushManager.getSubscription() ?? null;
}

async function bounded<T>(promise: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  return Promise.race([promise, new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('Notification operation timed out')), 3000);
  })]).finally(() => clearTimeout(timer));
}

export async function detachCurrentDevice(): Promise<boolean> {
  let subscription: PushSubscription | null;
  try { subscription = await bounded(currentSubscription()); } catch { return false; }
  if (!subscription) return true;
  let serverRemoved = false;
  try { await api('/api/push/unsubscribe', { endpoint: subscription.endpoint }, AbortSignal.timeout(3000)); serverRemoved = true; } catch { /* Still revoke at the browser. */ }
  try { return await bounded(subscription.unsubscribe()) || serverRemoved; } catch { return serverRemoved; }
}

export async function subscribeDevice(publicKey: string): Promise<void> {
  // Called directly from a button click, never on mount or on login.
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') throw new Error('Permissão não concedida. Você pode alterá-la nas configurações do navegador.');
  await navigator.serviceWorker.register(new URL('sw.js', document.baseURI), { scope: new URL('./', document.baseURI).pathname });
  let timer: ReturnType<typeof setTimeout>;
  const registration = await Promise.race([
    navigator.serviceWorker.ready,
    new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error('Não foi possível preparar as notificações. Recarregue e tente novamente.')), 15_000); }),
  ]).finally(() => clearTimeout(timer));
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
