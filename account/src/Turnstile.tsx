import { useEffect, useRef, useState } from 'react';

type WidgetOptions = {
  sitekey: string; action: string; size: 'compact'; language: 'pt-br'; 'response-field': false;
  callback: (token: string) => void; 'expired-callback': () => void; 'error-callback': () => void;
};
type TurnstileApi = { render: (element: HTMLElement, options: WidgetOptions) => string; remove: (id: string) => void };
declare global { interface Window { turnstile?: TurnstileApi } }
let loading: Promise<TurnstileApi> | undefined;

function loadScript(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (loading) return loading;
  loading = new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement('script');
    const timer = window.setTimeout(fail, 15_000);
    function fail() {
      window.clearTimeout(timer); script.remove(); loading = undefined;
      reject(new Error('Security widget unavailable'));
    }
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.onerror = fail;
    script.onload = () => {
      if (!window.turnstile) return fail();
      window.clearTimeout(timer); resolve(window.turnstile);
    };
    document.head.appendChild(script);
  });
  return loading;
}

export function Turnstile({ action, onToken }: { action: 'register' | 'resend'; onToken: (token: string) => void }) {
  const container = useRef<HTMLDivElement>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let disposed = false, widget: string | undefined, sdk: TurnstileApi | undefined;
    const controller = new AbortController();
    onToken(''); setError('');
    async function mount() {
      try {
        const response = await fetch('/api/config', { cache: 'no-store', credentials: 'same-origin', signal: controller.signal });
        if (!response.ok) throw new Error('Security configuration unavailable');
        const config = await response.json() as { turnstileSiteKey?: string };
        if (!config.turnstileSiteKey) throw new Error('Security configuration missing');
        sdk = await loadScript();
        if (disposed || !container.current) return;
        widget = sdk.render(container.current, {
          sitekey: config.turnstileSiteKey, action, size: 'compact', language: 'pt-br', 'response-field': false,
          callback: (token) => { if (!disposed) { setError(''); onToken(token); } },
          'expired-callback': () => { if (!disposed) { onToken(''); setError('Verificação expirada. Tente novamente.'); } },
          'error-callback': () => { if (!disposed) { onToken(''); setError('Não foi possível verificar. Tente novamente.'); } },
        });
      } catch {
        if (!disposed) { onToken(''); setError('Verificação indisponível. Confira a conexão e tente novamente.'); }
      }
    }
    void mount();
    return () => { disposed = true; controller.abort(); if (widget !== undefined) sdk?.remove(widget); };
  }, [action, onToken, attempt]);

  return <div className="security-challenge">
    <div ref={container} aria-label="Verificação de segurança" />
    {error && <><p className="error" role="alert">{error}</p><button type="button" onClick={() => setAttempt(value => value + 1)}>Tentar verificação novamente</button></>}
  </div>;
}
