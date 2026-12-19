import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, CircleCheck, Download, FileText, Play } from 'lucide-react';
import { team } from './data/deskCases';
import { apiHref, Portrait } from './deskLinks';
import { operation, resultFor, version } from './deskProgress';
import useUrlFilter from './useUrlFilter';
import IncidentLab from './IncidentLab';
import WorkOrders from './WorkOrders.tsx';
import { useStorageWarning } from './useDesk';
import {
  assignments, availableStep, analysisHint, beginAttempt, canComplete, categoryValues, priorityValues,
  professionalKey, professionalReport, readProfessional, rememberTrial, reportEvidence, reportHint, requestPath,
  saveProfessional, statusValues, type Assignment, type ProfessionalAttempt,
} from './professionalLab';
import './professional-lab.css';

type RecordProps = {
  item: Assignment;
  draft: ProfessionalAttempt;
  update: (patch: Partial<ProfessionalAttempt>) => void;
};
type PanelProps = RecordProps & { advance: () => void };
const assignmentIds = assignments.map(a => a.id);
const planHref = import.meta.env.BASE_URL + '?visao=plano';
const stages = ['Contrato', 'Consultas', 'Análise', 'Relatório'];
const kit = import.meta.env.BASE_URL + 'lab/api/';

function Choices({ id, question, value, choose }: {
  id: string; question: Assignment['contract']; value: number | null; choose: (index: number) => void;
}) {
  return <fieldset>
    <legend>{question.prompt}</legend>
    {question.options.map((option, i) => <label className="pro-answer" key={option}>
      <input type="radio" name={id} value={i} checked={value === i} onChange={() => choose(i)}/>
      <span>{option}</span>
    </label>)}
  </fieldset>;
}

function Contract({ item, draft, update, advance }: PanelProps) {
  const [notice, setNotice] = useState('');
  const question = item.contract;
  return <>
    <div className="pro-brief">
      <Portrait id={item.sender}/>
      <div><strong>{team[item.sender].name} · {team[item.sender].role}</strong><p>{item.brief}</p></div>
    </div>
    <p>Uma API permite que a tela peça dados a outro programa. O contrato é o manual desse pedido. Neste trecho, <b>GET</b> pede uma consulta e <b>/chamados</b> indica onde buscar os pedidos de ajuda.</p>
    <div className="pro-task">
      <section className="pro-contract" aria-label="Resumo do contrato da API">
        <h2>GET /chamados</h2>
        <p>Filtros que você pode enviar</p>
        <dl>{operation.parameters.map(p => <div key={p.name}>
          <dt>{p.name}</dt><dd>{p.schema.enum.join(' ou ')}</dd>
        </div>)}</dl>
        <p>Campos que você recebe</p>
        <code>id, status, categoria, prioridade</code>
        <details><summary>Como ler um pedido</summary>
          <code>GET /chamados?categoria=rede</code>
          <p>Depois de <code>?</code> vem o filtro. Aqui, pedimos os chamados de rede. Use <code>&amp;</code> para juntar dois filtros. Cada resultado precisa atender aos dois.</p>
          <a href={kit + 'openapi.json'} download>Baixar o contrato OpenAPI v{version}</a>
        </details>
      </section>
      <form onSubmit={event => {
        event.preventDefault();
        if (draft.contract === question.correct) advance();
        else setNotice(draft.contract === null ? 'Escolha uma opção para testar sua ideia.' : question.feedback[draft.contract]);
      }}>
        <Choices id="contract" question={question} value={draft.contract} choose={contract => {
          setNotice(''); update({ contract });
        }}/>
        <div className="pro-note" role="status">{notice}</div>
        <button className="pro-action">Conferir contrato <ArrowRight size={18}/></button>
      </form>
    </div>
    <details className="pro-extra"><summary>É meu primeiro contato com APIs</summary>
      <p>Reserve cerca de 5 minutos para entender o contrato e mais 25 para testar a API e escrever sua conclusão. Você pode parar e continuar em outra sessão.</p>
      <a href={apiHref}>Praticar um pedido simples antes de continuar</a>
    </details>
  </>;
}

function Filter({ id, label, options, value, change, empty }: {
  id: string; label: string; options: string[]; value: string; change: (value: string) => void; empty: string;
}) {
  return <label htmlFor={id}>{label}
    <select id={id} value={value} onChange={e => change(e.target.value)}>
      <option value="">{empty}</option>
      {options.map(v => <option key={v} value={v}>{v}</option>)}
    </select>
  </label>;
}

function Evidence({ item, draft }: Pick<RecordProps, 'item' | 'draft'>) {
  return <ol className="pro-evidence">
    {item.trials.map(({ path }) => {
      const result = draft.tests.includes(path) && resultFor(path);
      return <li key={path}>
        <code>GET {path}</code>
        {result ? <span>HTTP {result.status} · {result.status === 400 ? result.body.erro :
          result.body.map(t => '#' + t.id + ' (' + t.prioridade + ')').join(', ') || '[] · Lista vazia'}</span> : <span>Falta testar</span>}
      </li>;
    })}
  </ol>;
}

function Requests({ item, draft, update, advance }: PanelProps) {
  const latest = draft.tests[0];
  const lastParams = new URLSearchParams(latest?.split('?')[1]);
  const [status, setStatus] = useState(lastParams.get('status') ?? '');
  const [category, setCategory] = useState(lastParams.get('categoria') ?? '');
  const [priority, setPriority] = useState(lastParams.get('prioridade') ?? '');
  // Reapply the stored filters when an import or another tab updates this step.
  useEffect(() => {
    const filters = new URLSearchParams(latest?.split('?')[1]);
    setStatus(filters.get('status') ?? '');
    setCategory(filters.get('categoria') ?? '');
    setPriority(filters.get('prioridade') ?? '');
  }, [latest]);
  const path = requestPath(status, category, priority);
  const run = latest === path ? resultFor(latest) : null;
  const missing = item.trials.filter(t => !draft.tests.includes(t.path));
  const current = missing[0];
  const match = item.trials.find(t => t.path === path);
  const count = item.trials.length - missing.length;
  return <>
    <p>{item.contract.feedback[item.contract.correct]} Use os filtros abaixo e confira a resposta a cada teste. Os pedidos ficam no navegador.</p>
    <div className="pro-instruction" aria-live="polite">
      <strong>{current ? 'Próximo teste · ' + (count + 1) + ' de ' + item.trials.length : 'Consultas registradas'}</strong>
      <p>{current?.title || 'Você já tem as quatro evidências. Compare os resultados e prepare sua recomendação.'}</p>
    </div>
    <form onSubmit={event => { event.preventDefault(); update(rememberTrial(item, draft, path)); }}>
      <div className="pro-filters">
        <Filter label="Status" id="pro-status" value={status} options={statusValues} change={setStatus} empty="Todos"/>
        <Filter label="Categoria" id="pro-category" value={category} options={categoryValues} change={setCategory} empty="Todas"/>
        {item.id === 'alertas' && <Filter label="Prioridade experimental" id="pro-priority" options={priorityValues}
          value={priority} change={setPriority} empty="Sem indicar"/>}
      </div>
      <div className="pro-request">
        <code><b>GET</b> {path}</code>
        <button className={current ? 'pro-action' : 'pro-link'}><Play size={16}/> Testar consulta</button>
      </div>
    </form>
    <div aria-live="polite" aria-atomic="true">
      {run && <section className="pro-response">
        <h2>HTTP {run.status} · {run.status === 400 ? 'Pedido recusado' : run.body.length === 1 ? '1 chamado' : run.body.length + ' chamados'}</h2>
        {run.status === 400 ? <p>{run.body.erro}</p> : run.body.length ?
          <ul>{run.body.map(t => <li key={t.id}><strong>#{t.id}</strong> · {t.status} · {t.categoria} · prioridade {t.prioridade}</li>)}</ul> :
          <p><code>[]</code> A consulta foi aceita e nenhum chamado combinou com os filtros.</p>}
        <p>{match?.insight || (current ? 'Você testou outra combinação. Confira o próximo teste acima e ajuste os filtros.' : 'Teste extra. As quatro evidências continuam salvas.')}</p>
        <details><summary>Ver os dados da resposta (JSON)</summary><pre tabIndex={0} aria-label="Resposta JSON"><code>{JSON.stringify(run.body, null, 2)}</code></pre></details>
      </section>}
    </div>
    {!current && <button className="pro-action" onClick={advance}>Interpretar resultados <ArrowRight size={18}/></button>}
    <details className="pro-extra"><summary>{current ? 'Quero uma pista' : 'Rever as quatro consultas'}</summary>
      {current ? <><p>Monte este pedido usando os campos acima. Deixe de fora os filtros que não aparecem aqui.</p><code>GET {current.path}</code></> :
        <Evidence item={item} draft={draft}/>}
    </details>
  </>;
}

function Analysis({ item, draft, update, advance }: PanelProps) {
  const [notice, setNotice] = useState('');
  return <>
    <p>{item.brief}</p>
    <div className="pro-task">
      <section><h2>Suas evidências</h2>
        <Evidence item={item} draft={draft}/>
      </section>
      <form onSubmit={event => {
        event.preventDefault();
        const hint = analysisHint(item, draft);
        if (hint) setNotice(hint);
        else advance();
      }}>
        <Choices id="decision" question={item.decision} value={draft.decision} choose={decision => {
          setNotice(''); update({ decision });
        }}/>
        <label className="pro-field" htmlFor="pro-proof">{item.proofPrompt}</label>
        <input id="pro-proof" inputMode="numeric" maxLength={12} value={draft.proof}
          onChange={event => { setNotice(''); update({ proof: event.target.value }); }}/>
        <div className="pro-note" role="status">{notice}</div>
        <button className="pro-action">Conferir análise <ArrowRight size={18}/></button>
      </form>
    </div>
  </>;
}

function Report({ item, draft, update, advance }: PanelProps) {
  const [notice, setNotice] = useState('');
  const evidence = reportEvidence(item);
  return <form onSubmit={event => {
    event.preventDefault();
    if (draft.evidenceChoice !== evidence.correct) setNotice('Compare as duas respostas e confira o que elas demonstram.');
    else if (!canComplete(item, draft)) setNotice(reportHint(item, draft) || 'Revise suas consultas e a análise.');
    else advance();
  }}>
    <div className="pro-instruction"><strong>Análise conferida</strong><p>{item.decision.feedback[item.decision.correct]}</p></div>
    <h2>Escreva sua spike</h2>
    <p>Uma spike é uma investigação curta para reduzir uma dúvida técnica. As consultas e respostas entram no relatório automaticamente. Escreva a decisão e o que ainda precisa de teste.</p>
    <details className="pro-extra"><summary>Consultar as evidências</summary><Evidence item={item} draft={draft}/></details>
    <fieldset><legend>{evidence.prompt}</legend>{evidence.options.map((option, i) =>
      <label className="pro-field" key={option}><span><input type="radio" name="report-evidence" checked={draft.evidenceChoice === i}
        onChange={() => { update({ evidenceChoice: i }); setNotice(''); }} /> {option}</span></label>)}</fieldset>
    <label className="pro-field" htmlFor="pro-conclusion">Que decisão você recomenda e o que o chamado #{item.proof} demonstra?</label>
    <textarea id="pro-conclusion" rows={3} value={draft.conclusion} maxLength={1400}
      placeholder="Recomendo… Na consulta… o chamado…"
      onChange={event => { setNotice(''); update({ conclusion: event.target.value }); }}/>
    <label className="pro-field" htmlFor="pro-next">{item.nextPrompt}</label>
    <textarea id="pro-next" rows={3} value={draft.next} maxLength={700} placeholder="Ainda precisamos verificar…"
      onChange={event => { setNotice(''); update({ next: event.target.value }); }}/>
    <p className="pro-caption">Use apenas dados fictícios. O site confere as consultas, a decisão e a comparação das respostas. Sua explicação é uma autoavaliação.</p>
    <details className="pro-extra"><summary>Como revisar meu relatório?</summary>
      <ul>
        <li>Quem fez o pedido saberia o que pode fazer agora?</li>
        <li>Qual resposta da API comprova sua conclusão? Explique o que mudou entre dois testes.</li>
        <li>O que a amostra ainda não permite afirmar? Proponha um teste com um resultado esperado.</li>
      </ul>
    </details>
    <div className="pro-note" role="status">{notice}</div>
    <button className="pro-action">Concluir investigação <Check size={18}/></button>
  </form>;
}

function download(item: Assignment, attempt: ProfessionalAttempt) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([professionalReport(item, attempt)], { type: 'text/markdown;charset=utf-8' }));
  link.download = 'spike-' + item.id + '.md';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function Delivery({ item, draft, update, advance, allDone }: PanelProps & { allDone: boolean }) {
  const [confirm, setConfirm] = useState(false);
  return <>
    <section className="pro-instruction">
      <strong><CircleCheck size={20}/> Investigação concluída</strong>
      <p>{item.decision.options[item.decision.correct]}</p>
    </section>
    <h2>Minha recomendação</h2>
    <p className="pro-copy">{draft.conclusion}</p>
    <h2>Próximo teste</h2>
    <p className="pro-copy">{draft.next}</p>
    <details className="pro-extra"><summary>Conferir a spike em Markdown</summary>
      <pre tabIndex={0} aria-label="Relatório em Markdown">{professionalReport(item, draft)}</pre>
    </details>
    <div className="pro-actions">
      <button className="pro-action" onClick={() => download(item, draft)}><Download size={18}/> Baixar relatório (.md)</button>
      {allDone ? <a href={planHref}>Voltar ao plano <ArrowRight size={18}/></a> :
        <button className="pro-link" onClick={advance}>Próxima demanda <ArrowRight size={18}/></button>}
    </div>
    <details className="pro-extra"><summary>Testar no Bruno ou refazer a investigação</summary>
      <p>Para repetir as consultas fora da simulação, siga a oficina de criação da API e use o contrato do kit local.</p>
      <a href={apiHref + '&parte=criar'}>Abrir a oficina com C# e Bruno</a>
      <p>Baixe seu relatório antes de refazer. Recomeçar apaga as respostas desta demanda neste navegador.</p>
      {!confirm ? <button className="pro-link" onClick={() => setConfirm(true)}>Refazer esta demanda</button> :
        <div className="pro-actions"><button className="pro-action" onClick={() => setConfirm(false)}>Cancelar</button>
          <button className="pro-link" onClick={() => update(beginAttempt())}>Apagar e recomeçar</button></div>}
    </details>
  </>;
}

const panels = [Contract, Requests, Analysis, Report];

export default function ProfessionalLab() {
  const [study, setStudy] = useState(readProfessional);
  const failed = useStorageWarning();
  const heading = useRef<HTMLHeadingElement>(null);
  const [selected, setSelected] = useUrlFilter('demanda', '', assignmentIds);
  const item = assignments.find(a => a.id === (selected || study.last)) ?? assignments[0];
  const saved = study.records[item.id] ?? beginAttempt();
  const resume = new URLSearchParams(location.search).get('retomar') === '1';
  const draft = resume ? { ...saved, step: availableStep(item, saved) } : saved;
  const complete = Boolean(draft.completedAt);
  const allDone = assignments.every(a => study.records[a.id]?.completedAt);
  const Panel = panels[draft.step];
  useEffect(() => {
    const refresh = () => setStudy(readProfessional());
    const otherTab = (e: StorageEvent) => { if (!e.key || e.key === professionalKey) refresh(); };
    window.addEventListener('storage', otherTab);
    window.addEventListener('curva-aberta-backup-restored', refresh);
    window.addEventListener('pageshow', refresh);
    return () => {
      window.removeEventListener('storage', otherTab);
      window.removeEventListener('curva-aberta-backup-restored', refresh);
      window.removeEventListener('pageshow', refresh);
    };
  }, []);

  function save(id: string, record: ProfessionalAttempt) {
    if (resume) {
      const url = new URL(location.href);
      url.searchParams.delete('retomar');
      history.replaceState(history.state, '', url);
    }
    const value = { last: id, records: { ...readProfessional().records, [id]: record } };
    saveProfessional(value);
    setStudy(value);
    if (id !== item.id || record.step !== draft.step || Boolean(record.completedAt) !== complete) {
      requestAnimationFrame(() => {
        heading.current?.focus({ preventScroll: true });
        heading.current?.scrollIntoView({ block: 'start' });
      });
    }
  }
  function switchTo(id: string) {
    setSelected(id);
    save(id, readProfessional().records[id] ?? beginAttempt());
  }
  function update(patch: Partial<ProfessionalAttempt>) {
    const { completedAt, ...data } = draft;
    save(item.id, { ...data, ...patch });
  }
  function advance() {
    if (complete) switchTo(assignments.find(a => a.id !== item.id)!.id);
    else if (draft.step === 3) update({ completedAt: new Date().toISOString() });
    else update({ step: (draft.step + 1) as ProfessionalAttempt['step'] });
  }
  return <article className="professional-lab">
    <header className="pro-heading">
      <div><span><FileText size={17}/> Simulador profissional</span>
        <h1 ref={heading} tabIndex={-1}>{item.name}</h1>
      </div>
      <label>Demanda
        <select value={item.id} onChange={e => switchTo(e.target.value)}>
          {assignments.map(a => <option key={a.id} value={a.id}>{a.name}{study.records[a.id]?.completedAt && ' ✓'}</option>)}
        </select>
      </label>
    </header>
    <ol className="pro-stages" role="list" aria-label="Etapas da investigação">
      {stages.map((title, i) => <li key={title} aria-current={i === draft.step && !complete ? 'step' : undefined} data-done={i < draft.step || complete}>
        <span>{i < draft.step || complete ? <Check size={15} aria-label="Concluída"/> : i + 1}</span>{title}
      </li>)}
    </ol>
    {complete ? <Delivery key={item.id} item={item} draft={draft} update={update} advance={advance} allDone={allDone}/> :
      <Panel key={item.id} item={item} draft={draft} update={update} advance={advance}/>}
    <details className="pro-orders"><summary>Prática extra · Estoque e cobrança com C# e APIs</summary><WorkOrders /></details>
    <IncidentLab/>
    <footer>
      {!complete && draft.step > 0 && <button className="pro-link" onClick={() => update({ step: (draft.step - 1) as ProfessionalAttempt['step'] })}>
        <ArrowLeft size={16}/> Voltar a {stages[draft.step - 1].toLowerCase()}</button>}
      {!(complete && allDone) && <a href={planHref}>Voltar ao plano</a>}
      <span>{failed ? 'Salvamento bloqueado. Exporte o estudo antes de sair.' : 'Simulação com dados fictícios. Progresso local.'}</span>
    </footer>
  </article>;
}
