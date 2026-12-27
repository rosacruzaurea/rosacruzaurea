import { describe, expect, it, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { emptyPreferences } from '../../shared/push-input';
import { Account as App } from '../../src/App';
// UI tests stub only the external challenge boundary. Server validation has separate tests.
vi.mock('../../src/Turnstile', async () => {
  const { useEffect } = await import('react');
  return { Turnstile: ({ onToken }: { onToken: (token: string) => void }) => { useEffect(() => onToken('XXXX.DUMMY.TOKEN.XXXX'), [onToken]); return null; } };
});
import { ConfirmEmail } from '../../src/ConfirmEmail';

afterEach(() => { vi.unstubAllGlobals(); window.history.replaceState(null, '', '/'); });
const reply = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: {'Content-Type':'application/json'} });

describe('account interface', () => {
  it('registers into a pending state without granting access, then permits a verified login', async () => {
    const fetch = vi.fn().mockResolvedValueOnce(reply({}, 401))
      .mockResolvedValueOnce(reply({ success: true }))
      .mockResolvedValueOnce(reply({ user: { id: 'a', name: 'Pessoa Teste', email: 'fixture@example.test' } }))
      .mockResolvedValueOnce(reply({ preferences: emptyPreferences, devices: 0, publicKey: null, integrationEmail: 'fixture@example.test' }))
      .mockResolvedValueOnce(reply({ year: 2027, timeZone: 'America/Sao_Paulo', reminderTime: '09:00', events: [], selected: null, reminderUnavailable: false }))
      .mockResolvedValueOnce(reply({ success: true }));
    vi.stubGlobal('fetch', fetch);
    const user = userEvent.setup(); render(<App />);
    await user.click(await screen.findByRole('button', { name: 'Criar conta' }));
    await user.type(screen.getByLabelText('Nome'), 'Pessoa Teste');
    await user.type(screen.getByLabelText('Email'), 'fixture@example.test');
    await user.type(screen.getByLabelText('Senha'), 'Uma frase apenas para testes!');
    await user.click(screen.getByRole('button', { name: 'Criar conta' }));
    expect(await screen.findByRole('heading', { name: 'Confira seu email' })).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Sair da conta' })).toBeNull();
    expect(fetch.mock.calls[1][0]).toBe('/api/auth/sign-up/email');
    await user.click(screen.getByRole('button', { name: 'Voltar para entrar' }));
    await user.type(screen.getByLabelText('Email'), 'fixture@example.test');
    await user.type(screen.getByLabelText('Senha'), 'Uma frase apenas para testes!');
    await user.click(screen.getByRole('button', { name: /^Entrar$/ }));
    expect(await screen.findByRole('heading', { name: 'Já logado como fixture@example.test' })).toBeVisible();
    expect(await screen.findByRole('heading', { name: 'Calendário nacional 2027' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Sair da conta' }));
    expect(await screen.findByRole('heading', { name: 'Boas-vindas' })).toBeVisible();
  }, 15000);
  it('does not simulate successful login on a server failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(reply({}, 401)).mockResolvedValueOnce(reply({ message: 'Email ou senha inválidos.' }, 401)));
    const user = userEvent.setup(); render(<App />);
    await screen.findByRole('heading', { name: 'Boas-vindas' });
    await user.type(screen.getByLabelText('Email'), 'fixture@example.test');
    await user.type(screen.getByLabelText('Senha'), 'Uma frase apenas para testes!');
    await user.click(screen.getByRole('button', { name: /^Entrar$/ }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Email ou senha inválidos.');
    expect(screen.queryByRole('button', { name: 'Sair da conta' })).toBeNull();
  });

  it('lets an unconfirmed user request a new email and surfaces resend throttling', async () => {
    const fetch = vi.fn().mockResolvedValueOnce(reply({}, 401))
      .mockResolvedValueOnce(reply({ success: true }))
      .mockResolvedValueOnce(reply({ message: 'Muitas tentativas. Aguarde um minuto.' }, 429));
    vi.stubGlobal('fetch', fetch);
    const user = userEvent.setup(); render(<App />);
    await user.click(await screen.findByRole('button', { name: 'Reenviar confirmação de email' }));
    expect(screen.queryByLabelText('Senha')).toBeNull();
    await user.type(screen.getByLabelText('Email'), 'fixture@example.test');
    await user.click(screen.getByRole('button', { name: 'Enviar confirmação' }));
    await screen.findByRole('heading', { name: 'Confira seu email' });
    expect(fetch.mock.calls[1][0]).toBe('/api/auth/send-verification-email');
    await user.click(screen.getByRole('button', { name: 'Reenviar email' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Muitas tentativas');
  });

  it('removes the token from history and only confirms after an explicit click, without logging in', async () => {
    window.history.replaceState(null, '', '/confirmar-email#token=synthetic-test-token');
    const fetch = vi.fn().mockResolvedValue(reply({ success: true })); vi.stubGlobal('fetch', fetch);
    const user = userEvent.setup(); render(<ConfirmEmail />);
    expect(window.location.hash).toBe(''); expect(fetch).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Confirmar email' }));
    expect(await screen.findByRole('heading', { name: 'Email confirmado' })).toBeVisible();
    expect(fetch.mock.calls[0][0]).toBe('/api/auth/verify-email');
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ token: 'synthetic-test-token' });
    expect(screen.getByRole('link', { name: 'Entrar na conta' })).toHaveAttribute('href', './');
    expect(localStorage.length + sessionStorage.length).toBe(0);
  });

  it('does not claim verification success for an expired or invalid link', async () => {
    window.history.replaceState(null, '', '/confirmar-email#token=invalid');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(reply({ message: 'Link inválido ou expirado. Solicite um novo email.' }, 401)));
    const user = userEvent.setup(); render(<ConfirmEmail />);
    await user.click(screen.getByRole('button', { name: 'Confirmar email' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Link inválido ou expirado');
    expect(screen.queryByRole('heading', { name: 'Email confirmado' })).toBeNull();
  });

  it('handles an incomplete verification link without making a request', () => {
    const fetch = vi.fn(); vi.stubGlobal('fetch', fetch); render(<ConfirmEmail />);
    expect(screen.getByRole('alert')).toHaveTextContent('Abra o link completo');
    expect(screen.queryByRole('button', { name: 'Confirmar email' })).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });
});
