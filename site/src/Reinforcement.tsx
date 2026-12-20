import { useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronLeft, Lightbulb, RotateCw, SquareTerminal } from 'lucide-react';
import {
  adaptiveEvent, answeredCorrectly, checkReinforcement, correction, readAdaptive, recommendations,
  retryingAfterHelp, saveAdaptive, startReinforcement, type AdaptiveEntry, type Recommendation,
} from './adaptiveStudy';
import { getGuidedTitle, guidedIds } from './data/guidedCourse';
import { reviewFor } from './data/guidedReview';
import { reinforcementFor } from './data/reinforcement';
import { recommendedLesson, type FormationProgress } from './formationProgress';
import { solved } from './lessonReview';
import StudyCode from './StudyCode';
import EditorTraining from './EditorTraining';
import './formation.css';
import './guided-course.css';
import './reinforcement.css';

const base = import.meta.env.BASE_URL;
const link = (id: string, view = 'reforco') => base + '?visao=' + view + '&inicio=' + (guidedIds.indexOf(id) + 1);
type Props = { progress: FormationProgress; lessonId?: string };
type Selected = { progress: FormationProgress; id: string; issue?: Recommendation };

function Practice({ progress, id, issue }: Selected) {
  const inputId = useId();
  const title = useRef<HTMLHeadingElement>(null);
  const answer = useRef<HTMLTextAreaElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const [entries, setEntries] = useState(readAdaptive);
  const ids = recommendations(progress, entries);
  const remaining = ids.filter(item => item.id !== id);
  const [initialIssue] = useState(issue);
  const reason = ids.find(item => item.id === id) ?? initialIssue;
  const saved = entries[id];
  const entry = saved && (!reason || reason.signal === saved.signal) ? saved : startReinforcement(saved, reason?.signal);
  const practice = reinforcementFor(id, entry.variant);
  const done = answeredCorrectly(id, entry);
  const retrying = !done && retryingAfterHelp(entry);
  const assisted = done && entry.help > 0;
  const revealed = entry.help === 2;
  const incorrect = Boolean(entry.checkedAt && !done);
  const skill = reviewFor(id, 0).skill;
  const review = progress.lessons[id]?.review;
  // A solved drill leaves the queue. Retain its return path across reloads.
  const fromReview = review && /^(review|request|help)-/.test(entry.signal);
  const back = link(id, 'formacao') + (fromReview ? '&revisao=1' + (solved(id, review) ? '&nova=1' : '') : '');
  const backLabel = fromReview ? 'Voltar à revisão' : 'Voltar à aula';

  useEffect(() => {
    const refresh = () => setEntries(readAdaptive());
    const events = ['storage', 'curva-aberta-backup-restored', adaptiveEvent, 'pageshow'];
    events.forEach(name => window.addEventListener(name, refresh));
    return () => events.forEach(name => window.removeEventListener(name, refresh));
  }, []);

  function save(next: AdaptiveEntry) {
    saveAdaptive(id, next);
    setEntries(readAdaptive());
  }
  function another() {
    save(startReinforcement(entry, entry.signal));
    requestAnimationFrame(() => title.current?.focus());
  }
  return <article className="formation refresh-skill">
    <div className="refresh-nav">
      <a href={back}><ChevronLeft size={18}/>{backLabel}</a>
      <span>Aula {guidedIds.indexOf(id) + 1} · Reforço</span>
    </div>
    <header>
      <h1 tabIndex={-1} ref={title}>{skill}</h1>
      {retrying ? <p>Seu acerto anterior está salvo. {entry.help ? 'Pode continuar no seu ritmo.' : 'O exemplo mudou. Tente prever a saída sem abrir a pista.'}</p> : reason && !done ? <>
        <p>{reason.reason}</p>
        {reason.source !== 'practice' && <details>
          <summary>Como retomar a ideia</summary>
          <p>{reason.detail}</p>
        </details>}
      </> : <p>{done ? 'Agora você pode voltar ao exercício ou experimentar outra versão.' :
        'Treino livre. Leia este exemplo curto e imagine o resultado no painel.'}</p>}
    </header>

    <div className="refresh-board">
      <div className="refresh-program">
        <figure className="study-console">
          <figcaption><SquareTerminal size={18}/> Programa em C#</figcaption>
          <StudyCode code={practice.code} activeLine={entry.help || done ? practice.focusLine : undefined} label="Programa de treino" />
        </figure>
        {practice.input !== undefined && <p className="refresh-input">
          {practice.input === '' ? 'A pessoa aperta Enter sem digitar nada.' : <>A pessoa digita <strong>{practice.input}</strong> e aperta Enter.</>}
        </p>}
      </div>
      <form className="refresh-answer" onSubmit={event => {
        event.preventDefault();
        if (done || revealed) return;
        const next = checkReinforcement(id, entry);
        save(next);
        if (answeredCorrectly(id, next)) requestAnimationFrame(() => {
          const feedback = result.current;
          if (!feedback) return;
          feedback.focus({ preventScroll: true });
          const form = feedback.closest('form');
          if (form && form.offsetHeight <= window.innerHeight) form.scrollIntoView({ block: 'nearest' });
          else feedback.scrollIntoView({ block: 'center' });
        });
      }}>
        <label htmlFor={inputId}>O que aparece na tela?</label>
        <p id={inputId + '-description'}>Escreva só a saída, uma linha por mensagem.</p>
        <textarea id={inputId} ref={answer} rows={3} maxLength={250} spellCheck={false} autoComplete="off"
          autoCapitalize="off" autoCorrect="off" aria-describedby={inputId + '-description' + (incorrect ? ' ' + inputId + '-feedback' : '')} aria-invalid={incorrect && !revealed}
          readOnly={done || revealed} value={entry.text} onChange={event => save({ ...entry, text: event.target.value, checkedAt: undefined })}/>
        {!done && !revealed && <div className="refresh-actions">
          <button className="formation-primary" type="submit" disabled={!entry.text.trim() || incorrect}>Conferir resposta</button>
          <button type="button" className="refresh-secondary" onClick={() => save({ ...entry, help: entry.help ? 2 : 1 })}>
            <Lightbulb size={17}/>{entry.help ? 'Ver solução' : 'Pedir uma pista'}
          </button>
        </div>}
        <div id={inputId + '-feedback'} role="status" aria-live="polite" aria-atomic="true">
          {done ? <div className="refresh-result" ref={result} tabIndex={-1}>
            <strong><CheckCircle2 size={19}/>{assisted ? 'Você acertou com ajuda.' : entry.proof?.afterHelp ? 'Você resolveu outra versão sem pista!' : 'Você acertou de primeira.'}</strong>
            <p>{practice.explanation}</p>
            <p className="refresh-note">Treino concluído. {assisted ? 'Se quiser, teste o que aprendeu em outra versão ou ' : 'Você pode retomar de onde parou ou '}<a href={base + '?visao=plano'}>ver o plano de hoje</a>.</p>
          </div> : revealed ? <div className="refresh-result">
            <strong>Saída explicada</strong>
            <pre>{practice.output}</pre>
            <p>{practice.explanation}</p>
            <p className="refresh-note">Para testar o que aprendeu, tente o próximo exemplo.</p>
          </div> : entry.help > 0 && <div className="refresh-result">
            <strong>{incorrect ? 'Vamos ajustar?' : 'Pista'} · Linha {practice.focusLine}</strong>
            <p>{incorrect ? correction(practice, entry.text) : practice.hint}</p>
          </div>}
        </div>
        {incorrect && !revealed && <button type="button" className="refresh-secondary" onClick={() => answer.current?.focus()}>Ajustar minha resposta</button>}
        {(done || revealed) && <div className="refresh-actions">
          {done && !assisted && <a className="formation-primary" href={back}>{backLabel} <ArrowRight size={18}/></a>}
          <button type="button" className={done && !assisted ? 'refresh-secondary' : 'formation-primary'} onClick={another}>
            <RotateCw size={16}/>{assisted ? 'Tentar sozinho agora' : 'Tentar outra versão'}
          </button>
          {assisted && <a className="refresh-secondary" href={back}>{backLabel} <ArrowRight size={18}/></a>}
        </div>}
      </form>
    </div>
    <details className="refresh-extra">
      <summary>Escolher outro treino</summary>
      {remaining.length > 0 && <section>
        <h2>Outros pontos para praticar</h2>
        {remaining.map(item => <a key={item.id} href={link(item.id)}>{item.skill}</a>)}
      </section>}
      <label htmlFor={inputId + '-lesson'}>Aula para praticar</label>
      <select id={inputId + '-lesson'} value={id} onChange={event => { window.location.href = link(event.target.value); }}>
        {guidedIds.map((lesson, i) => <option key={lesson} value={lesson}>{i + 1}. {getGuidedTitle(lesson)}</option>)}
      </select>
    </details>
  </article>;
}

export default function Reinforcement({ progress, lessonId }: Props) {
  const [target] = useState(() => {
    const items = recommendations(progress);
    const id = lessonId && guidedIds.includes(lessonId) ? lessonId : items[0]?.id ?? recommendedLesson(progress) ?? guidedIds[0];
    return { id, issue: items.find(item => item.id === id) };
  });
  if (lessonId && new URLSearchParams(window.location.search).get('origem') === 'editor')
    return <EditorTraining key={lessonId} id={lessonId}/>;
  return <Practice key={target.id} progress={progress} {...target} />;
}
