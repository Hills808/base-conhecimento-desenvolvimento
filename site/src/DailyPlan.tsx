import { useEffect, useState } from 'react';
import { ArrowRight, CalendarDays, Check, CheckCheck, ChevronRight, Clock3, RotateCw } from 'lucide-react';
import { buildPlan, describe, finished, planForToday, readStudy } from './dailyPlan';
import { budgets, localDay, minutesFor, planEvent, readPlan, savePlan, type Focus } from './planStorage';
import { recommendations, adaptiveEvent } from './adaptiveStudy';
import { guidedIds } from './data/guidedCourse';
import { type FormationProgress } from './formationProgress';
import { deskEvent } from './deskProgress';
import { studioEvent } from './studioProgress';
import { professionalEvent } from './professionalLab';
import './daily-plan.css';

const base = import.meta.env.BASE_URL;
const events = ['storage','pageshow','focus','curva-aberta-backup-restored', planEvent, deskEvent, adaptiveEvent, studioEvent, professionalEvent];
export default function DailyPlan({ progress }: { progress: FormationProgress }) {
  const [snapshot, setSnapshot] = useState(readPlan);
  const [day, setDay] = useState(() => new Date());
  const study = readStudy(progress);
  const plan = planForToday(study, snapshot, day);
  const { items, minutes, focus } = plan;
  const tasks = items.map(item => ({...describe(item, study), ...item, done: finished(item, study)}));
  const done = tasks.filter(t => t.done).length;
  const next = tasks.find(t => !t.done);
  const gap = focus === 'csharp' && recommendations(progress,study.adaptive)[0];
  const other: Focus = focus === 'apis' ? 'csharp' : 'apis';
  const parts = tasks.reduce((sum, t) => sum + minutesFor(t), 0);
  const label = day.toLocaleDateString('pt-BR', {weekday:'long', day:'numeric', month:'long'});

  useEffect(() => {
    const refresh = () => { setDay(new Date()); setSnapshot(readPlan()); };
    events.forEach(name => window.addEventListener(name, refresh));
    const midnight = new Date(day);
    midnight.setHours(24,0,0,0);
    const timer = window.setTimeout(refresh, Math.max(0,midnight.getTime() - Date.now()) + 100);
    return () => {
      events.forEach(name => window.removeEventListener(name, refresh));
      window.clearTimeout(timer);
    };
  }, [day]);

  useEffect(() => {
    if (snapshot.day !== plan.day) {
      setSnapshot(plan);
      if (readPlan().day !== plan.day) savePlan(plan);
    }
  }, [snapshot.day, plan.day]);

  const arrange = (time = minutes, topic = focus) => {
    const now = new Date();
    const updated = buildPlan(study, time, topic, now);
    setDay(now);
    setSnapshot(updated);
    savePlan(updated);
  };
  const finishedDay = Boolean(tasks.length && !next);
  const hasMore = !next && buildPlan(study, minutes, focus, day).items.length > 0;
  return <article className="daily">
    <header className="daily-heading">
      <div>
        <time dateTime={localDay(day)}><CalendarDays size={17}/>{label[0].toUpperCase() + label.slice(1)}</time>
        <h1>Plano de hoje</h1>
      </div>
      <div className="daily-options">
        <label>Quero estudar
          <select value={focus} onChange={e => arrange(minutes, e.target.value as Focus)}>
            <option value="csharp">C# do zero</option>
            <option value="apis">APIs no trabalho</option>
          </select>
        </label>
        <fieldset><legend>Tempo disponível</legend>
          <div>{budgets.map(m => <button type="button" key={m} aria-pressed={minutes === m}
            onClick={() => { if (minutes !== m) arrange(m); }}>{m} min</button>)}</div>
        </fieldset>
      </div>
    </header>
    <div className="daily-content">
      <div className="daily-current">
        {next ? <>
          <span className="daily-kicker"><Clock3 size={17}/> Agora · cerca de {minutesFor(next)} min</span>
          <h2>{next.heading}</h2>
          <p>{next.description}</p>
          <a className="daily-action" href={next.href}>{next.action} <ArrowRight size={19}/></a>
        </> : <>
          <span className="daily-kicker"><CheckCheck size={20}/>{finishedDay ? 'Todas as etapas feitas' : 'Em dia'}</span>
          <h2>{finishedDay ? 'Plano de hoje concluído!' : 'Nenhuma etapa pendente nesse tempo.'}</h2>
          <p>{finishedDay ? 'Você pode parar por aqui. Seu próximo plano vai levar em conta o que praticou hoje.' :
            'Veja suas entregas, mude o tempo disponível ou explore outro assunto.'}</p>
          {hasMore ? <button className="daily-action" onClick={() => arrange()}>Praticar mais um pouco <ArrowRight size={19}/></button>
            : <button className="daily-action" onClick={() => arrange(minutes, other)}>{other === 'apis' ? 'Explorar APIs' : 'Voltar ao C#'} <ArrowRight size={19}/></button>}
        </>}
        {gap && (next?.kind !== 'reinforce' || next.id !== gap.id) && <div className="daily-support">
          <p>{gap.reason}</p>
          <a href={base + '?visao=reforco&inicio=' + (guidedIds.indexOf(gap.id) + 1)}>Reforçar · {gap.skill} <ChevronRight size={15}/></a>
        </div>}
      </div>
      <section className="daily-agenda" aria-label="Etapas de hoje">
        <div className="daily-progress"><h2>{parts ? 'Seu roteiro' : 'Seu estudo'}</h2>
          {tasks.length > 0 && <span role="status">{done} de {tasks.length} {tasks.length === 1 ? 'etapa' : 'etapas'}</span>}
        </div>
        <ol role="list">
          {tasks.map((t,i) => <li key={t.kind + t.id} data-done={t.done} aria-current={next === t ? 'step' : undefined}>
            <a href={t.href}>
              <span className="daily-dot">{t.done ? <Check aria-label="Concluída" size={17}/> : i+1}</span>
              <span>{t.heading}</span>
              <small>{minutesFor(t)} min</small>
            </a>
          </li>)}
        </ol>
        {parts > 0 && <p className="daily-total">Cerca de {parts} min no total. Pode fazer uma pausa entre as etapas.</p>}
        <a className="daily-collection" href={base + '?visao=projeto'}>Ver meu projeto <ArrowRight size={17}/></a>
      </section>
    </div>
    <footer className="daily-footer">
      <p>Volte aqui depois de praticar. O plano acompanha o que você fez.</p>
      {next && <button onClick={() => arrange()} title="Refaz o roteiro com o que falta praticar, sem apagar seu progresso"><RotateCw size={15}/> Reorganizar o que falta</button>}
    </footer>
  </article>;
}
