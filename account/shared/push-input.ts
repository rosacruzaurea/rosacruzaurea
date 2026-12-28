import { z } from 'zod';
import type { CalendarView } from './calendar';

// A subscription is an outbound network capability, not an arbitrary URL supplied by a client.
export function allowedPushEndpoint(value: string): boolean {
  try {
    const url = new URL(value);
    return value.length <= 2048 && url.protocol === 'https:' && !url.username && !url.password &&
      !url.port && !url.hash && url.pathname !== '/' && (
        url.hostname === 'fcm.googleapis.com' || url.hostname === 'web.push.apple.com' ||
        url.hostname.endsWith('.push.services.mozilla.com') || url.hostname.endsWith('.notify.windows.com')
      );
  } catch { return false; }
}

export const preferencesInput = z.object({
  services: z.boolean(), events: z.boolean(),
  meetings: z.boolean().optional(),
  conferenceRegistration: z.boolean().optional(),
  conferenceAttendance: z.boolean().optional(),
}).strict();
export const emptyPreferences = {
  services: false, events: false, meetings: false,
  conferenceRegistration: false, conferenceAttendance: false,
};
export const endpointInput = z.object({ endpoint: z.string().refine(allowedPushEndpoint) }).strict();
export const subscriptionInput = z.object({
  endpoint: z.string().refine(allowedPushEndpoint),
  expirationTime: z.number().int().positive().max(8_640_000_000_000_000).nullable(),
  keys: z.object({
    p256dh: z.string().regex(/^[A-Za-z0-9_-]{87}$/),
    auth: z.string().regex(/^[A-Za-z0-9_-]{22}$/),
  }).strict(),
}).strict();
export type NotificationPreferences = Required<z.infer<typeof preferencesInput>>;
export interface PushSettings {
  preferences: NotificationPreferences;
  devices: number;
  publicKey: string | null;
  integrationEmail: string;
  schedule: Pick<CalendarView, 'policies' | 'reminderTime' | 'deliveryWindowMinutes'>;
}

export function decodeKey(value: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(value.replace(/-/g, '+').replace(/_/g, '/')), char => char.charCodeAt(0));
}

export async function validSubscriptionKeys(keys: { p256dh: string; auth: string }): Promise<boolean> {
  try {
    const publicKey = decodeKey(keys.p256dh);
    if (publicKey.length !== 65 || publicKey[0] !== 4 || decodeKey(keys.auth).length !== 16) return false;
    await crypto.subtle.importKey('raw', publicKey, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
    return true;
  } catch { return false; }
}
