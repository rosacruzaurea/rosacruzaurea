import { z } from 'zod';

const date = z.iso.date();
const time = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/);
export const purposeInput = z.enum(['service', 'meeting', 'registration', 'attendance', 'other']);
export type ReminderPurpose = z.infer<typeof purposeInput>;
export const purposeLabels: Record<ReminderPurpose, string> = {
  service: 'Lembrete de serviço', meeting: 'Lembrete de reunião',
  registration: 'Lembrete para fazer a inscrição',
  attendance: 'Lembrete para confirmar sua presença', other: 'Evento em breve',
};
const programItem = z.object({ dayOffset: z.number().int().min(0).max(7), time, title: z.string().min(1).max(200) }).strict();
const eventInput = z.object({
  id: z.string().regex(/^[a-z0-9-]{1,75}$/),
  title: z.string().min(1).max(200),
  type: z.enum(['service', 'meeting', 'conference', 'other', 'break']),
  // Editorial classification only: never changes reminder purpose or consent.
  category: z.enum(['regular', 'special']).optional(),
  date, endDate: date.optional(), time: time.optional(),
  status: z.enum(['active', 'cancelled', 'needs-review']),
  sourcePage: z.number().int().min(1).max(3),
  program: z.enum(['monthly', 'national']).optional(), note: z.string().max(500).optional(),
}).strict();
const rule = z.object({ daysBefore: z.number().int().min(0).max(30), purpose: purposeInput }).strict();
export const calendarInput = z.object({
  schemaVersion: z.literal(1), year: z.number().int().min(2000).max(2100),
  timeZone: z.literal('America/Sao_Paulo'), reminderTime: time,
  deliveryWindowMinutes: z.number().int().min(1).max(360),
  retryReserveMinutes: z.number().int().min(1).max(60),
  source: z.object({ file: z.string(), sha256: z.string().regex(/^[a-f0-9]{64}$/), pages: z.literal(3) }).strict(),
  policies: z.object({
    service: z.array(rule).length(1), meeting: z.array(rule).length(1),
    conference: z.array(rule).length(2), other: z.array(rule).length(1),
  }).strict(),
  events: z.array(eventInput).max(2000),
  programs: z.object({ monthly: z.array(programItem), national: z.array(programItem) }).strict(),
  recurringRules: z.array(z.object({
    id: z.string(), title: z.string(), sourcePage: z.literal(3),
    status: z.literal('needs-review'), description: z.string(), reason: z.string(),
  }).strict()),
  notes: z.array(z.string()),
}).strict().superRefine((value, ctx) => {
  const [hour, minute] = value.reminderTime.split(':').map(Number);
  if (hour * 60 + minute + value.deliveryWindowMinutes > 1440 ||
      value.retryReserveMinutes >= value.deliveryWindowMinutes) {
    ctx.addIssue({ code: 'custom', message: 'Reminder window must end on the same day and leave time for initial delivery' });
  }
  const ids = new Set<string>();
  for (const event of value.events) {
    if (ids.has(event.id) || !event.date.startsWith(`${value.year}-`) || (event.endDate && event.endDate < event.date) ||
      (event.program && event.type !== 'conference')) {
      ctx.addIssue({ code: 'custom', message: `Invalid/duplicate event: ${event.id}` });
    }
    ids.add(event.id);
  }
  const expected = { service: ['service'], meeting: ['meeting'], conference: ['registration', 'attendance'], other: ['other'] };
  for (const type of Object.keys(expected) as (keyof typeof expected)[]) {
    if (value.policies[type].map(r => r.purpose).sort().join() !== expected[type].sort().join()) {
      ctx.addIssue({ code: 'custom', message: `Invalid purposes for ${type}` });
    }
  }
});
export type Calendar = z.infer<typeof calendarInput>;
export type CalendarEvent = Calendar['events'][number];
export interface CalendarView {
  year: number;
  timeZone: string;
  reminderTime: string;
  deliveryWindowMinutes: number;
  events: CalendarEvent[];
  programs: Calendar['programs'];
  policies: Calendar['policies'];
  selected: { event: CalendarEvent; purpose: ReminderPurpose } | null;
  reminderUnavailable: boolean;
}

export function reminderWindowEnd(schedule: Pick<CalendarView, 'reminderTime' | 'deliveryWindowMinutes'>): string {
  const [hour, minute] = schedule.reminderTime.split(':').map(Number);
  const end = hour * 60 + minute + schedule.deliveryWindowMinutes;
  return `${String(Math.floor(end / 60)).padStart(2, '0')}:${String(end % 60).padStart(2, '0')}`;
}
