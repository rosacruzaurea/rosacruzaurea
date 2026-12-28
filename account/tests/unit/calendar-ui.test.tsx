import { afterEach, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Calendar } from '../../src/Calendar';
import { NotificationSettings } from '../../src/NotificationSettings';
import { calendar } from '../fixtures-calendar';
import { emptyPreferences } from '../../shared/push-input';

afterEach(() => { vi.unstubAllGlobals(); window.history.replaceState({}, '', '/'); });
const view = {
  ...calendar, events: calendar.events.filter(e => e.status === 'active' && e.type !== 'break'),
  selected: null, reminderUnavailable: false,
};
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: {'Content-Type':'application/json'} });

it('keeps all five opt-ins separate, saves them and displays the integration email', async () => {
  const fetch = vi.fn(async (path: string, options?: RequestInit) => {
    if (path === '/api/push/settings') return reply({ preferences: emptyPreferences, publicKey: null, devices: 0,
      integrationEmail: 'pessoa@example.test', schedule: calendar });
    if (path === '/api/push/preferences') return reply({ success: Boolean(options?.body) });
    return reply(view);
  });
  vi.stubGlobal('fetch', fetch);
  const user = userEvent.setup(); render(<NotificationSettings />);
  await screen.findByText(/Preferências da conta: pessoa@example.test/);
  expect(screen.getAllByText(/entre 09:00 e 12:00 de Brasília, antes do início do evento/)).toHaveLength(5);
  for (const box of screen.getAllByRole('checkbox')) expect(box).not.toBeChecked();
  await user.click(screen.getByLabelText('Conferências: inscrição'));
  await user.click(screen.getByLabelText('Reuniões'));
  await user.click(screen.getByRole('button', { name: 'Salvar preferências' }));
  await screen.findByText('Preferências salvas para todos os seus dispositivos.');
  const body = fetch.mock.calls.find(([path]) => path === '/api/push/preferences')![1]!.body as string;
  expect(JSON.parse(body)).toEqual({ ...emptyPreferences, meetings: true, conferenceRegistration: true });
});

it('opens an authenticated reminder, shows the conference program and never simulates registration', async () => {
  window.history.replaceState({}, '', '/?reminder=00000000-0000-0000-0000-000000000001');
  const event = calendar.events.find(e => e.id === 'fixture-regular-dec')!;
  const fetch = vi.fn().mockResolvedValue(reply({ ...view, selected: { event, purpose: 'attendance' } }));
  vi.stubGlobal('fetch', fetch);
  render(<Calendar />);
  await screen.findByText('Lembrete para confirmar sua presença');
  expect(screen.getByText(/Este lembrete não realiza nem confirma essas ações/)).toBeVisible();
  expect(screen.queryByRole('button', { name: /Confirmar presença/i })).toBeNull();
  expect(fetch.mock.calls[0][0]).toContain('?reminder=00000000');
  expect(screen.getAllByText('Dia 1, 15:00: Atividade fictícia').length).toBeGreaterThan(0);
});

it('shows empty months and a retryable server failure without inventing events', async () => {
  const fetch = vi.fn().mockResolvedValueOnce(reply({ message: 'Indisponível' }, 503)).mockResolvedValue(reply(view));
  vi.stubGlobal('fetch', fetch);
  const user = userEvent.setup(); render(<Calendar />);
  expect(await screen.findByRole('alert')).toHaveTextContent('Indisponível');
  await user.click(screen.getByRole('button', { name: 'Tentar carregar calendário' }));
  await user.selectOptions(await screen.findByLabelText('Mês do calendário'), '01');
  expect(screen.getByText('Nenhum evento com data confirmada neste mês.')).toBeVisible();
});

it('filters special events and months together without saving preferences', async () => {
  const fetch = vi.fn().mockImplementation(async () => reply(view));
  vi.stubGlobal('fetch', fetch);
  const user = userEvent.setup(); const { container } = render(<Calendar />);
  await user.selectOptions(await screen.findByLabelText('Mês do calendário'), 'all');
  expect(container.querySelectorAll('.calendar-event')).toHaveLength(3);
  await user.selectOptions(screen.getByLabelText('Categoria do evento'), 'special');
  expect(container.querySelectorAll('.calendar-event')).toHaveLength(1);
  expect(container.querySelectorAll('.event-category')).toHaveLength(1);
  await user.selectOptions(screen.getByLabelText('Mês do calendário'), '03');
  expect(container.querySelectorAll('.calendar-event')).toHaveLength(1);
  expect(screen.getByRole('heading', { name: /Atividade fictícia especial/ })).toBeVisible();
  await user.selectOptions(screen.getByLabelText('Mês do calendário'), '02');
  expect(screen.getByText('Nenhum evento com data confirmada neste filtro.')).toBeVisible();
  await user.selectOptions(screen.getByLabelText('Mês do calendário'), 'all');
  await user.selectOptions(screen.getByLabelText('Categoria do evento'), 'regular');
  expect(container.querySelectorAll('.calendar-event')).toHaveLength(2);
  expect(container.querySelectorAll('.event-category')).toHaveLength(0);
  expect(fetch.mock.calls.every(([, options]) => !options?.method || options.method === 'GET')).toBe(true);
});

it('keeps the selected reminder visible independently of the editorial filter', async () => {
  const event = calendar.events.find(e => e.id === 'fixture-regular-feb')!;
  vi.stubGlobal('fetch', vi.fn().mockImplementation(async () => reply({ ...view, selected: { event, purpose: 'registration' } })));
  const user = userEvent.setup(); const { container } = render(<Calendar />);
  await user.selectOptions(await screen.findByLabelText('Categoria do evento'), 'special');
  expect(container.querySelector('.selected-reminder')).toHaveTextContent(event.title);
  expect(screen.getByText(/Este lembrete não realiza nem confirma essas ações/)).toBeVisible();
});
