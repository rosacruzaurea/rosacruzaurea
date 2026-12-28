import { useEffect, useState, type FormEvent } from 'react';
import { api } from './api';
import { currentSubscription, detachCurrentDevice, subscribeDevice, supportsPush } from './push-device';
import { emptyPreferences, type NotificationPreferences, type PushSettings } from '../shared/push-input';
import { Calendar } from './Calendar';
import { reminderWindowEnd } from '../shared/calendar';

export function NotificationSettings() {
  const [settings, setSettings] = useState<PushSettings | null>(null);
  const [preferences, setPreferences] = useState<NotificationPreferences>(emptyPreferences);
  const [active, setActive] = useState(false);
  const [hasDevice, setHasDevice] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const supported = supportsPush();

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const result = await api<PushSettings>('/api/push/settings', undefined, controller.signal);
        if (controller.signal.aborted) return;
        setSettings(result); setPreferences({ ...emptyPreferences, ...result.preferences });
        const sub = await currentSubscription();
        if (controller.signal.aborted) return;
        setHasDevice(Boolean(sub));
        if (sub) {
          const status = await api<{ subscribed: boolean }>('/api/push/device', { endpoint: sub.endpoint }, controller.signal);
          if (!controller.signal.aborted) setActive(status.subscribed && Notification.permission === 'granted');
        }
      } catch (e) { if (!controller.signal.aborted) setError(e instanceof Error ? e.message : 'Não foi possível carregar os lembretes.'); }
    }
    void load();
    return () => controller.abort();
  }, []);

  async function save(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      await api('/api/push/preferences', preferences);
      setNotice('Preferências salvas para todos os seus dispositivos.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível salvar.'); }
    finally { setBusy(false); }
  }
  async function toggleDevice() {
    setBusy(true); setError(''); setNotice('');
    try {
      if (hasDevice) {
        if (!await detachCurrentDevice()) throw new Error('Não foi possível desativar. Tente novamente ou revogue a permissão no navegador.');
        setActive(false); setHasDevice(false); setNotice('Notificações desativadas neste dispositivo.');
      } else {
        if (!settings?.publicKey) throw new Error('Notificações ainda não configuradas.');
        await subscribeDevice(settings.publicKey);
        setActive(true); setHasDevice(true); setNotice('Dispositivo ativado. Escolha e salve os lembretes que deseja receber.');
      }
    } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível alterar as notificações.'); }
    finally { setBusy(false); }
  }

  return <section className="notifications" aria-labelledby="notification-title">
    <h3 id="notification-title">Seus lembretes</h3>
    <p>Escolha o que deseja acompanhar. Tudo começa desativado.</p>
    {settings && <p className="hint">Preferências da conta: {settings.integrationEmail}. Use o mesmo email nos sistemas de inscrição e de alunos quando as integrações estiverem disponíveis.</p>}
    <form onSubmit={save}>
      <fieldset disabled={busy || !settings}>
        <legend>Tipos de lembrete</legend>
        {([
          ['services', 'Serviços', 'service', 'service'],
          ['meetings', 'Reuniões', 'meeting', 'meeting'],
          ['conferenceRegistration', 'Conferências: inscrição', 'conference', 'registration'],
          ['conferenceAttendance', 'Conferências: presença', 'conference', 'attendance'],
          ['events', 'Palestras e outros eventos', 'other', 'other'],
        ] as const).map(([key, label, type, purpose]) => <div key={key}>
          <label className="check-option"><input type="checkbox" checked={preferences[key]}
            onChange={e => setPreferences(current => ({ ...current, [key]: e.target.checked }))} />{label}</label>
          {settings?.schedule && <p className="hint">
            {settings.schedule.policies[type].find(r => r.purpose === purpose)?.daysBefore === 0 ? 'No próprio dia' :
              `${settings.schedule.policies[type].find(r => r.purpose === purpose)?.daysBefore} dia(s) antes`},
            {' '}entre {settings.schedule.reminderTime} e {reminderWindowEnd(settings.schedule)} de Brasília, antes do início do evento.
          </p>}
        </div>)}
        <button className="secondary" type="submit">Salvar preferências</button>
      </fieldset>
    </form>
    <p className="hint">{active ? 'Notificações ativas neste dispositivo.' : 'Notificações desativadas neste dispositivo.'}</p>
    {supported ? <>
      <button type="button" className="secondary" disabled={busy || !settings || (!hasDevice && !settings.publicKey)} onClick={toggleDevice}>
        {busy ? 'Aguarde…' : hasDevice ? 'Desativar neste dispositivo' : 'Ativar neste dispositivo'}
      </button>
      {settings && !settings.publicKey && <p className="hint">A ativação estará disponível quando as notificações forem configuradas.</p>}
    </> : <p className="hint">Este navegador não oferece notificações aqui. No iPhone ou iPad compatível, adicione o app à Tela de Início e abra por lá.</p>}
    <p className="hint">Os avisos usam texto discreto, mas o navegador pode identificar o aplicativo. Ao sair da conta, desativamos este dispositivo. Você pode revogar a permissão nas configurações do navegador.</p>
    {notice && <p role="status">{notice}</p>}
    {error && <p className="error" role="alert">{error}</p>}
    {settings && <Calendar />}
  </section>;
}
