import { useEffect, useState } from 'react';
import { api } from './api';
import { purposeLabels, reminderWindowEnd, type CalendarEvent, type CalendarView } from '../shared/calendar';

const displayDate = (date: string) => new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
const types = { service: 'Serviço', meeting: 'Reunião', conference: 'Conferência', other: 'Atividade', break: 'Recesso' };
const months = Array.from({ length: 12 }, (_, i) => new Intl.DateTimeFormat('pt-BR', { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2027, i, 1))));

export function Calendar() {
  const [data, setData] = useState<CalendarView | null>(null);
  const [month, setMonth] = useState('all');
  const [category, setCategory] = useState('all');
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const reminder = new URLSearchParams(window.location.search).get('reminder');
    setError('');
    void api<CalendarView>(`/api/push/calendar${reminder ? `?reminder=${encodeURIComponent(reminder)}` : ''}`, undefined, controller.signal)
      .then(result => {
        if (controller.signal.aborted) return;
        setData(result);
        const today = new Intl.DateTimeFormat('sv-SE', { timeZone: result.timeZone }).format(new Date());
        const next = result.selected?.event ?? result.events.find(e => (e.endDate ?? e.date) >= today);
        setMonth(next ? next.date.slice(5, 7) : 'all');
      }).catch(e => { if (!controller.signal.aborted) setError(e instanceof Error ? e.message : 'Não foi possível carregar o calendário.'); });
    return () => controller.abort();
  }, [attempt]);

  function eventCard(event: CalendarEvent) {
    return <article className="calendar-event" key={event.id}>
      <p className="eyebrow">{types[event.type]}
        {event.category === 'special' && <span className="event-category">Evento especial</span>}
      </p>
      <h4>{event.title}</h4>
      <p><time dateTime={event.date}>{displayDate(event.date)}</time>
        {event.endDate && ` a ${displayDate(event.endDate)}`}
        {event.time ? ` · ${event.time}` : ' · Horário não informado'}</p>
      {event.note && <p className="hint">{event.note}</p>}
      {event.program && data && <details><summary>Programação da conferência</summary>
        <ul>{data.programs[event.program].map((item, i) => <li key={i}>
          Dia {item.dayOffset + 1}, {item.time}: {item.title}
        </li>)}</ul>
      </details>}
    </article>;
  }
  const visible = data?.events.filter(e =>
    (month === 'all' || e.date.slice(5, 7) === month) &&
    (category === 'all' || (e.category ?? 'regular') === category)) ?? [];
  return <section className="calendar" aria-labelledby="calendar-title">
    <h3 id="calendar-title">Calendário nacional{data ? ` ${data.year}` : ''}</h3>
    {error ? <><p role="alert" className="error">{error}</p><button className="secondary" onClick={() => setAttempt(x => x + 1)}>Tentar carregar calendário</button></> :
      !data ? <p role="status">Carregando calendário…</p> : <>
        <p className="hint">Datas e horários de Brasília. Os envios são distribuídos entre {data.reminderTime} e {reminderWindowEnd(data)}, conforme suas preferências e antes do início do evento. O recebimento depende do dispositivo e da conexão.</p>
        {data.reminderUnavailable && <p role="status">Este lembrete não está mais disponível para sua conta. Confira o calendário atualizado abaixo.</p>}
        {data.selected && <div className="selected-reminder">
          <h4>{purposeLabels[data.selected.purpose]}</h4>
          {eventCard(data.selected.event)}
          {['registration', 'attendance'].includes(data.selected.purpose) && <p>Confira sua inscrição ou presença no sistema de inscrição habitual. Este lembrete não realiza nem confirma essas ações.</p>}
        </div>}
        <label>Mês do calendário<select value={month} onChange={e => setMonth(e.target.value)}>
          <option value="all">Todos os meses</option>
          {months.map((name, i) => <option key={name} value={String(i + 1).padStart(2, '0')}>{name}</option>)}
        </select></label>
        <label>Categoria do evento<select value={category} onChange={e => setCategory(e.target.value)}>
          <option value="all">Todas as categorias</option>
          <option value="special">Evento especial</option>
          <option value="regular">Demais eventos</option>
        </select></label>
        <p className="hint">A categoria destaca eventos especiais. Ela não altera suas preferências nem os prazos dos lembretes.</p>
        {visible.length ? visible.map(eventCard) : <p>{category === 'all'
          ? 'Nenhum evento com data confirmada neste mês.'
          : 'Nenhum evento com data confirmada neste filtro.'}</p>}
        <p className="hint">Inscrições e cadastro de alunos ainda não estão integrados. Consulte os responsáveis sobre participação e eventuais alterações.</p>
      </>}
  </section>;
}
