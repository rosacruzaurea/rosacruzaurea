import { afterEach, expect, it, vi } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import { Turnstile } from '../../src/Turnstile';

afterEach(() => vi.unstubAllGlobals());

it('clears expired and failed challenge tokens and removes the widget on unmount', async () => {
  const renderWidget = vi.fn().mockReturnValue('widget-id'), remove = vi.fn();
  vi.stubGlobal('turnstile', { render: renderWidget, remove });
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ turnstileSiteKey: 'public-test-key' })));
  const onToken = vi.fn(); const view = render(<Turnstile action="register" onToken={onToken} />);
  await waitFor(() => expect(renderWidget).toHaveBeenCalledOnce());
  const options = renderWidget.mock.calls[0][1];
  expect(options.action).toBe('register');
  act(() => options.callback('test-token')); expect(onToken).toHaveBeenLastCalledWith('test-token');
  act(() => options['expired-callback']()); expect(onToken).toHaveBeenLastCalledWith('');
  expect(screen.getByRole('alert')).toHaveTextContent('expirada');
  act(() => options['error-callback']()); expect(onToken).toHaveBeenLastCalledWith('');
  view.unmount(); expect(remove).toHaveBeenCalledWith('widget-id');
});

it('shows a retry path when security configuration cannot load, without issuing a token', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 503 })));
  const onToken = vi.fn(); render(<Turnstile action="resend" onToken={onToken} />);
  expect(await screen.findByRole('alert')).toHaveTextContent('indisponível');
  expect(screen.getByRole('button', { name: 'Tentar verificação novamente' })).toBeVisible();
  expect(onToken.mock.calls.every(([token]) => token === '')).toBe(true);
});
