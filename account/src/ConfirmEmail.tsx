import { useEffect, useRef, useState } from 'react';
import { api } from './api';

export function ConfirmEmail({initialToken}:{initialToken?:string}={}) {
  const [token, setToken] = useState(() => initialToken ?? new URLSearchParams(window.location.hash.slice(1)).get('token') ?? '');
  const [status, setStatus] = useState<'ready' | 'busy' | 'done' | 'error'>('ready');
  const [error, setError] = useState('');
  const inFlight = useRef(false);
  useEffect(() => {
    // Never persist a verification token in URL history or browser storage.
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }, []);

  async function confirm() {
    if (inFlight.current) return;
    inFlight.current = true; setStatus('busy'); setError('');
    try {
      const result = await api('/api/auth/verify-email', { token });
      if (!result.success) throw new Error('Não foi possível confirmar o email.');
      setToken(''); setStatus('done');
    } catch (e) {
      setStatus('error'); setError(e instanceof Error ? e.message : 'Não foi possível confirmar o email.');
    } finally { inFlight.current = false; }
  }

  return <main className="confirmation-page">
    <section className="card" aria-labelledby="confirm-title">
      <p className="eyebrow">ROSACRUZ ÁUREA</p>
      <h1 id="confirm-title">{status === 'done' ? 'Email confirmado' : 'Confirme seu email'}</h1>
      {status === 'done' ? <p role="status">Seu email foi confirmado. Agora entre com sua senha.</p> : token ? <>
        <p>Confirme para concluir esta etapa do cadastro. O link vale por uma hora.</p>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="primary" disabled={status === 'busy'} onClick={confirm}>{status === 'busy' ? 'Confirmando…' : 'Confirmar email'}</button>
      </> : <p role="alert">Abra o link completo recebido no email ou solicite uma nova confirmação na tela de entrada.</p>}
      <p><a className="text-link" href="./">{status === 'done' ? 'Entrar na conta' : 'Voltar para entrar ou reenviar'}</a></p>
    </section>
  </main>;
}
