import { useEffect, useState } from 'react';
import { ArrowRight, CheckCheck, Target } from 'lucide-react';
import { guidedGroups, guidedIds, getGuidedTitle } from './data/guidedCourse';
import { guidedHref, reviewHref } from './GuidedCourse';
import { adaptiveEvent, readAdaptive } from './adaptiveStudy';
import { recommendedLesson, type FormationProgress } from './formationProgress';
import { competencyMap } from './competencyMap';
import { readStudio, studioEvent } from './studioProgress';

const labels = { new: 'Sem registro', practice: 'Em prática', support: 'Reforçar', solo: 'Sem pista', retained: 'Consolidada' };
const actions = { lesson: 'Abrir aula', review: 'Revisar', reinforce: 'Fazer reforço' };

export default function SkillMap({ progress }: { progress: FormationProgress }) {
  const [adaptive, refresh] = useState(readAdaptive);
  const [studio, refreshStudio] = useState(readStudio);
  useEffect(() => {
    const update = () => { refresh(readAdaptive()); refreshStudio(readStudio()); };
    const events = ['storage', 'pageshow', adaptiveEvent, studioEvent, 'curva-aberta-backup-restored'];
    events.forEach(name => window.addEventListener(name, update));
    return () => events.forEach(name => window.removeEventListener(name, update));
  }, []);
  const rows = competencyMap(progress, adaptive, studio);
  const [selected, select] = useState<string>();
  const item = rows.find(row => row.id === selected) ?? rows.find(row => row.status === 'support')
    ?? rows.find(row => row.id === recommendedLesson(progress)) ?? rows[0];
  const number = guidedIds.indexOf(item.id) + 1;
  const href = item.action === 'reinforce' ? import.meta.env.BASE_URL + '?visao=reforco&inicio=' + number
    : item.action === 'review' ? reviewHref(item.id, true) : guidedHref(item.id);
  return <section className="skill-map" id="competencias" aria-labelledby="map-title">
    <h2 id="map-title"><Target aria-hidden="true" /> Mapa de competências</h2>
    <p>Escolha uma aula para ver o que você já demonstrou e como avançar.</p>
    <div className="skill-key">{(Object.keys(labels) as (keyof typeof labels)[]).map(state =>
      <span key={state} data-level={state}><b>{rows.filter(row => row.status === state).length}</b> {labels[state]}</span>)}</div>
    {guidedGroups.map(group => <div className="skill-band" key={group.title}>
      <strong>{group.title}</strong>
      <div>{group.ids.map(id => {
        const index = guidedIds.indexOf(id);
        const row = rows[index];
        const title = 'Aula ' + (index + 1) + ' · ' + row.skill + ' · ' + labels[row.status];
        return <button key={id} type="button" data-level={row.status} aria-pressed={item.id === id}
          title={title} aria-label={title} onClick={() => select(id)}>{index + 1}</button>;
      })}</div>
    </div>)}
    <div className="skill-detail" aria-live="polite" aria-atomic="true">
      <strong>Aula {number} · {labels[item.status]}</strong>
      <h3>{item.skill}</h3>
      <p>{item.detail}</p>
      <a className="course-text-link" href={href}>{actions[item.action]} · {getGuidedTitle(item.id)} <ArrowRight size={17} aria-hidden="true" /></a>
    </div>
    <details><summary>Como o domínio é avaliado?</summary>
      <p>Uma versão aprovada e recuperável do desafio no editor conta como prática. Rascunhos, modo livre e conclusões antigas do editor não comprovam aprovação.</p>
      <p><CheckCheck size={18} aria-hidden="true" /> Uma competência se consolida com dois acertos em versões diferentes da revisão, sem pistas e com intervalo de pelo menos 24 horas. O mapa usa os registros deste navegador.</p>
    </details>
  </section>;
}
