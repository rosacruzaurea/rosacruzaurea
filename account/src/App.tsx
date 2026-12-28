import {DemoAccount} from './DemoAccount';
import {DeleteAccount} from './DeleteAccount';
import {BackendBoundary} from './BackendBoundary';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { api, ApiError } from './api';
import type { PublicUser } from '../shared/auth-input';
import { ConfirmEmail } from './ConfirmEmail';
import { Turnstile } from './Turnstile';
import { NotificationSettings } from './NotificationSettings';
import { detachCurrentDevice } from './push-device';

export function Account({availability='ready'}:{availability?:'ready'|'checking'|'unavailable'}={}) {
  const [mode, setMode] = useState<'login' | 'register' | 'resend'>('login');
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [challenge, setChallenge] = useState('');
  const [challengeEpoch, setChallengeEpoch] = useState(0);
  const [user, setUser] = useState<PublicUser | null>(null);
  const [checking, setChecking] = useState(availability!=='unavailable');
  const [sessionUnavailable,setSessionUnavailable]=useState(false);
  const [notice,setNotice]=useState('');
  const enabled=availability==='ready'&&!sessionUnavailable;
  const isChecking=availability==='checking'||(availability==='ready'&&checking);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const sequence = useRef(0);
  const inFlight = useRef(false);
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if(availability!=='ready'){setChecking(availability==='checking');setUser(null);return;}
    const controller = new AbortController();
    async function check() {
      if (inFlight.current) return;
      const turn = ++sequence.current;
      // Keep the authenticated view mounted when a browser permission prompt restores focus.
      try {
        const data = await api('/api/me', undefined, controller.signal);
        if (turn === sequence.current) { setUser(data.user ?? null); setError(''); setSessionUnavailable(false); }
      } catch (e) {
        if (turn !== sequence.current || controller.signal.aborted) return;
        setUser(null);
        setSessionUnavailable(!(e instanceof ApiError && e.status===401));
        setError(e instanceof ApiError && e.status === 401 ? '' : 'Não foi possível verificar sua sessão. Recarregue a página para tentar novamente.');
      } finally { if (turn === sequence.current && !controller.signal.aborted) setChecking(false); }
    }
    void check();
    window.addEventListener('focus', check);
    window.addEventListener('pageshow', check);
    return () => { controller.abort(); sequence.current++; window.removeEventListener('focus', check); window.removeEventListener('pageshow', check); };
  }, [availability]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || !enabled || checking) return;
    if (mode !== 'login' && !challenge) { setError('Conclua a verificação de segurança.'); return; }
    inFlight.current = true;
    ++sequence.current;
    setBusy(true); setError('');
    const form = event.currentTarget;
    const fields = new FormData(form);
    const body = { email: fields.get('email'), ...(mode !== 'resend' ? { password: fields.get('password') } : {}), ...(mode === 'register' ? { name: fields.get('name') } : {}), ...(mode !== 'login' ? { turnstileToken: challenge } : {}) };
    try {
      const path = mode === 'resend' ? '/api/auth/send-verification-email' : `/api/auth/${mode === 'register' ? 'sign-up' : 'sign-in'}/email`;
      const data = await api(path, body);
      if (mode === 'login') {
        if (!data.user) throw new Error('Resposta inesperada. Tente novamente.');
        setUser(data.user);
      } else {
        if (!data.success) throw new Error('Resposta inesperada. Tente novamente.');
        setPendingEmail(String(body.email));
      }
      form.reset();
    } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível concluir.'); }
    finally { inFlight.current = false; setBusy(false); setChecking(false); setChallenge(''); setChallengeEpoch(value => value + 1); title.current?.focus(); }
  }

  async function resend() {
    if (!enabled || inFlight.current || !pendingEmail || !challenge) return;
    inFlight.current = true; setBusy(true); setError('');
    try { await api('/api/auth/send-verification-email', { email: pendingEmail, turnstileToken: challenge }); }
    catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível reenviar.'); }
    finally { inFlight.current = false; setBusy(false); setChallenge(''); setChallengeEpoch(value => value + 1); }
  }

  async function logout() {
    if (inFlight.current) return;
    inFlight.current = true; ++sequence.current;
    setBusy(true); setError('');
    try {
      const detached = await detachCurrentDevice();
      await api('/api/auth/sign-out', {}); setUser(null); setMode('login');
      if (!detached) setError('Você saiu. Para interromper os avisos neste dispositivo, revogue a permissão de notificações no navegador.');
    }
    catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível sair. Tente novamente.'); }
    finally { inFlight.current = false; setBusy(false); }
  }

  return (
    <div className="account-page">
      <div className="account-intro"><h1>Lembretes</h1><p>Escolha receber notificações das palestras e de outras atividades.</p></div>
      <section className="access" aria-labelledby="form-title">
        <div className="card">
          {availability==='checking'&&<p role="status" className="availability-notice">Verificando a disponibilidade do serviço…</p>}
          {!enabled&&!isChecking&&<p id="account-preview-notice" role="status" className="availability-notice">Prévia do formulário: você pode preencher os campos com dados fictícios. Não use seu email ou sua senha reais. O envio está indisponível enquanto a API não estiver conectada; nenhum cadastro ou login será realizado.</p>}
          {notice&&<p role="status">{notice}</p>}
          {isChecking ? <><h2 id="form-title">Um instante</h2><p role="status">Verificando sua sessão…</p></> : pendingEmail ? <>
            <h2 id="form-title" ref={title} tabIndex={-1}>Confira seu email</h2>
            <p role="status">Se o endereço precisar de confirmação, você receberá um link válido por uma hora. Confira também a pasta de spam.</p>
            <p>Depois de confirmar, volte para entrar com sua senha.</p>
            {error && <p className="error" role="alert">{error}</p>}
            <Turnstile key={`pending-${challengeEpoch}`} action="resend" onToken={setChallenge} />
            <button className="primary" disabled={busy || !challenge} onClick={resend}>{busy ? 'Aguarde…' : 'Reenviar email'}</button>
            <p className="switch"><button disabled={busy} onClick={() => { setPendingEmail(null); setMode('login'); setError(''); }}>Voltar para entrar</button></p>
          </> : user ? <>
            <h2 id="form-title" ref={title} tabIndex={-1}>Já logado como {user.email}</h2>
            <DeleteAccount onDeleted={()=>{sequence.current++;setUser(null);setPendingEmail(null);setMode('login');setError('');setNotice('Conta excluída. Suas sessões e preferências de lembretes foram removidas.');}} />
            <NotificationSettings key={user.id} />
            {error && <p className="error" role="alert">{error}</p>}
            <button className="primary" disabled={busy} onClick={logout}>{busy ? 'Saindo…' : 'Sair da conta'}</button>
          </> : <>
            <h2 id="form-title" ref={title} tabIndex={-1}>{!enabled ? (mode === 'register' ? 'Cadastro (prévia)' : mode === 'resend' ? 'Reenvio de confirmação (prévia)' : 'Login (prévia)') : mode === 'register' ? 'Crie sua conta' : mode === 'resend' ? 'Reenviar confirmação' : 'Boas-vindas'}</h2>
            <p className="lead">{!enabled ? 'Teste apenas o preenchimento. Nenhum dado será enviado.' : mode === 'register' ? 'Preencha os campos para começar.' : mode === 'resend' ? 'Informe o email usado no cadastro.' : 'Entre para acessar seu espaço.'}</p>
            <form onSubmit={submit} aria-busy={busy} aria-describedby={!enabled?'account-preview-notice':undefined}>
              <fieldset disabled={busy}>
                {mode === 'register' && <label>Nome<input name="name" type="text" autoComplete={enabled?'name':'off'} minLength={2} maxLength={100} required /></label>}
                <label>Email<input name="email" type="email" autoComplete={enabled?'email':'off'} placeholder={!enabled?'pessoa@example.test':undefined} maxLength={254} required /></label>
                {mode !== 'resend' && <label>Senha<input name="password" type="password" autoComplete={!enabled?'off':mode === 'register' ? 'new-password' : 'current-password'} minLength={mode === 'register' ? 15 : 12} maxLength={128} aria-describedby={mode === 'register' ? 'password-hint' : undefined} required /></label>}
                {mode === 'register' && <p className="hint" id="password-hint">Use de 15 a 128 caracteres. Uma frase longa ajuda.</p>}
                {error && <p className="error" role="alert">{error}</p>}
                {enabled && mode !== 'login' && <Turnstile key={`${mode}-${challengeEpoch}`} action={mode === 'register' ? 'register' : 'resend'} onToken={setChallenge} />}
                <button className="primary" type="submit" disabled={!enabled || (mode !== 'login' && !challenge)}>{busy ? 'Aguarde…' : mode === 'register' ? 'Criar conta' : mode === 'resend' ? 'Enviar confirmação' : 'Entrar'}</button>
              </fieldset>
            </form>
            <p className="switch">{mode === 'login' ? 'Primeiro acesso?' : 'Já tem uma conta?'} <button disabled={busy} type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>{mode === 'login' ? 'Criar conta' : 'Entrar'}</button></p>
            {mode === 'login' && <p className="switch"><button disabled={busy} type="button" onClick={() => { setMode('resend'); setError(''); }}>Reenviar confirmação de email</button></p>}
          </>}
          <p className="pilot-note">Versão de desenvolvimento. Use apenas dados fictícios.</p>
        </div>
      </section>
    </div>
  );
}

export function App() {
  const [initialToken]=useState(()=>{const value=new URLSearchParams(window.location.hash.slice(1)).get('token')||'';if(window.location.hash)window.history.replaceState(null,'',window.location.pathname+window.location.search);return value;});
  return <BackendBoundary fallback={state=><Account availability={state}/>} >{mode=>mode==='demo'?<DemoAccount/>:new URLSearchParams(window.location.search).has('confirmar-email') ? <ConfirmEmail initialToken={initialToken} /> : <Account />}</BackendBoundary>;
}
