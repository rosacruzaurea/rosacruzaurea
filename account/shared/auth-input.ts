import { z } from 'zod';

export const credentials = z.object({
  email: z.string().trim().max(254).email().transform((value) => value.toLowerCase()),
  password: z.string().min(12).max(128),
}).strict();

export const registration = credentials.extend({ password: z.string().min(15).max(128), name: z.string().trim().min(2).max(100) });

export const deleteAccount = z.object({ password: credentials.shape.password, confirm: z.literal(true) }).strict();

export const emptyBody = z.object({}).strict();
export const verificationRequest = credentials.pick({ email: true });
export const verificationToken = z.object({ token: z.string().min(1).max(2048) }).strict();
const challenge = { turnstileToken: z.string().min(1).max(2048) };
export const protectedRegistration = registration.extend(challenge);
export const protectedVerificationRequest = verificationRequest.extend(challenge);

export type PublicUser = { id: string; name: string; email: string };

export function publicUser(user: PublicUser): PublicUser {
  return { id: user.id, name: user.name, email: user.email };
}
