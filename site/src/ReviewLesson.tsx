import { useId, useRef } from 'react';
import { guidedIds, getGuidedTitle } from './data/guidedCourse';
import { reviewFor, variantCount } from './data/guidedReview';
import { type GuidedAttempt } from './formationProgress';
import { checkReview, evidence, startReview, solved, type Review } from './lessonReview';
import { guidedHref } from './GuidedCourse';
import { apiHref } from './deskLinks';
import StudyCode from './StudyCode';

export default function ReviewLesson({ id, attempt, change }: {
  id: string;
  attempt: GuidedAttempt;
  change: (patch: Partial<GuidedAttempt>) => void;
}) {
  const inputId = useId();
  const title = useRef<HTMLHeadingElement>(null);
  const saved = attempt.review;
  const fresh = new URLSearchParams(location.search).get('nova') === '1';
  const r = saved && !(fresh && solved(id, saved)) ? saved : startReview(saved);
  const task = reviewFor(id, r.variant);
  const done = solved(id, r);
  const nextId = guidedIds[guidedIds.indexOf(id) + 1];
  const back = guidedHref(id);
  const next = !attempt.completedAt ? back : nextId ? guidedHref(nextId) : apiHref;
  const save = (review: Review) => {
    if (fresh) {
      const url = new URL(location.href);
      url.searchParams.delete('nova');
      history.replaceState(history.state, '', url);
    }
    change({ review });
  };
  const another = () => {
    save(startReview(r));
    requestAnimationFrame(() => title.current?.focus());
  };
  return <article className="formation guided-course review-lesson">
    <div className="course-topline"><a href={back}>Voltar à aula</a><span>Revisão · Versão {r.variant + 1} de {variantCount}</span></div>
    <header className="course-title">
      <h1 ref={title} tabIndex={-1}>{task.skill}</h1>
      <p>Leia o programa e escreva o que apareceria na tela. Se precisar, peça uma pista e depois tente outra versão.</p>
    </header>
    <section className="course-lesson-content">
      <StudyCode code={task.code} />
      {task.input !== undefined && <p>{task.input === '' ? 'A pessoa só aperta Enter.' : <>A pessoa digita <strong>{task.input}</strong> e aperta Enter.</>}</p>}
      <label className="formation-note" htmlFor={inputId}>O que aparece na tela?</label>
      <p className="course-meta" id={inputId + '-guide'}>Uma linha por mensagem. Os números da margem servem apenas para guiar a leitura.</p>
      <textarea className="course-code-input" id={inputId} rows={3} maxLength={250} readOnly={done} spellCheck={false}
        value={r.text} aria-describedby={inputId + '-guide'} onChange={e => save({ ...r, text: e.target.value, checked: false })} />
      {!done && <div className="course-workshop-actions">
        <button className="formation-primary" disabled={!r.text.trim() || r.checked} onClick={() => save(checkReview(id, r))}>Conferir minha resposta</button>
        {r.help < 2 && <button onClick={() => save({ ...r, help: r.help ? 2 : 1 })}>{r.help ? 'Ver resposta explicada' : 'Pedir uma pista'}</button>}
      </div>}
      <div role="status" aria-live="polite" aria-atomic="true">
        {done ? <div className="course-feedback is-correct">
          <strong>{r.help ? 'Você resolveu com ajuda.' : 'Você acertou sem pedir pista nesta versão.'}</strong>
          <p>{task.explain}</p>
          {evidence(r).later && <p>Você já acertou duas versões sem pista com pelo menos um dia de intervalo.</p>}
        </div> : r.help > 0 && <div className="course-feedback">
          {r.checked && <strong>A saída ainda é diferente. Confira a ordem, os espaços e as letras maiúsculas.</strong>}
          <p>{task.hint}</p>
          {r.help === 2 && <><pre><code>{task.output}</code></pre><p>{task.explain}</p></>}
          <p className="course-meta">Esta versão conta como tentativa com ajuda. Você pode testar outra sem pista.</p>
        </div>}
      </div>
      {done && <>
        <fieldset className="course-options reflection">
          <legend>Você consegue explicar por que saiu esse resultado?</legend>
          <p className="course-meta">Tente em voz alta. Aponte a linha que decidiu a resposta e diga o que mudaria se você alterasse um valor.</p>
          <div className="course-workshop-actions">
            <button aria-pressed={r.repeat === false} onClick={() => save({ ...r, repeat: false })}>Consegui explicar</button>
            <button aria-pressed={r.repeat === true} onClick={() => save({ ...r, repeat: true })}>Quero revisar</button>
          </div>
        </fieldset>
        <p role="status" className="course-meta">{!attempt.completedAt ? 'Este teste fica salvo. Volte para registrar a prática da aula.' : r.repeat || r.help ? 'A revisão fica sugerida na página inicial. Você também pode tentar agora.' : evidence(r).later ? 'Vamos sugerir a próxima revisão em sete dias.' : 'Vamos sugerir outra versão na página inicial daqui a um dia.'}</p>
      </>}
      <div className="course-actions">
        {(done || r.help > 0) && <button className={r.help || r.repeat ? 'formation-primary' : undefined} onClick={another}>Tentar outra versão</button>}
        {done && <a className={!r.help && !r.repeat ? 'formation-primary' : 'course-text-link'} href={next}>{!attempt.completedAt ? 'Continuar a aula' : nextId ? 'Próxima aula · ' + getGuidedTitle(nextId) : 'Começar APIs do zero'}</a>}
        {r.checked && (!done || r.help > 0) && <a className="course-text-link" href={import.meta.env.BASE_URL + '?visao=reforco&inicio=' + (guidedIds.indexOf(id) + 1)}>Praticar com outro exemplo</a>}
        <a className="course-text-link" href={import.meta.env.BASE_URL + '?visao=plano'}>Voltar ao plano de hoje</a>
      </div>
    </section>
  </article>;
}
