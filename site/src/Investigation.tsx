import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, Check, CircleCheck, CircleDashed, ClipboardCheck, Clock3, Code2, Download, FileJson2, FlaskConical, Inbox, Lightbulb, MessagesSquare, Send, Terminal } from 'lucide-react';
import { cases, team, type Case } from './data/deskCases';
import { canFinish, evidence, fresh, operation, pathLimit, readDesk, remember, resultFor, simulate, suggestedCase, version, writeDesk, type RecordData, type Result } from './deskProgress';
import { apiHref, caseHref, caseNumber, Portrait } from './deskLinks';
import { downloadReport } from './deskReport';
import useDesk, { useStorageWarning } from './useDesk';
import useUrlFilter from './useUrlFilter';
import './desk.css';
import './investigation.css';

const base = import.meta.env.BASE_URL;
const kit = base + 'lab/api/';
const stages = ['Chamado', 'Bancada', 'Revisão'];
const icons = [MessagesSquare, Terminal, ClipboardCheck];
type Session = { item: Case; record: RecordData; change: (patch: Partial<RecordData>) => void; move: (index: number) => void };
const members = Object.keys(team) as (keyof typeof team)[];

function Messages({ item }: {item: Case}) {
  const [person, setPerson] = useState<keyof typeof team | null>(null);
  return <section className="team-thread">
    <h2><MessagesSquare size={19}/> Conversa com a equipe</h2>
    <div className="message">
      <Portrait id={item.sender}/>
      <div><strong>{team[item.sender].name}</strong> <small>{team[item.sender].role}</small><p>{item.message}</p></div>
    </div>
    <div className="ask-team">
      <p>Quem pode esclarecer a dúvida?</p>
      <div>{members.map(id => <button type="button" key={id} aria-pressed={person === id} onClick={() => setPerson(id)}>
        <Portrait id={id} />{team[id].name}<small>{team[id].role}</small>
      </button>)}</div>
      <div aria-live="polite">{person && <p className="case-callout"><strong>{team[person].name}</strong> · {item.replies[person]}</p>}</div>
    </div>
  </section>;
}

function Prediction({ item, record, change, move }: Session) {
  const [choice, setChoice] = useState(record.prediction);
  const locked = record.history.length > 0;
  return <>
    <Messages item={item} />
    <form className="prediction-form" onSubmit={e => {
      e.preventDefault();
      if (choice === null) return;
      if (!locked) change({ prediction: choice });
      move(1);
    }}>
      <h2><Lightbulb size={19} /> Sua hipótese</h2>
      <fieldset disabled={locked}><legend>{item.prediction}</legend>
        {item.options.map((text, i) => <label key={text}><input type="radio" name="prediction" value={i} required checked={choice === i} onChange={() => setChoice(i)} />{text}</label>)}
      </fieldset>
      <p>{locked ? 'Sua previsão inicial foi guardada para comparar com os resultados.' : 'Pode errar. Você vai testar sua hipótese com duas consultas.'}</p>
      <button className="desk-btn" type="submit">Abrir bancada <ArrowRight size={17}/></button>
    </form>
  </>;
}

function summary(run: Result) {
  if (run.status === 400) return run.body.erro;
  return run.body.length ? run.body.map(row => '#' + row.id).join(', ') : '[] · Nenhum chamado';
}

function Response({ run }: {run: Result}) {
  const [json, setJson] = useState(false);
  return <section className="response-panel" aria-labelledby="response-title">
    <div className="response-title">
      <h3 id="response-title">Resposta <span className={run.status === 200 ? 'ok' : 'bad'}>HTTP {run.status}</span></h3>
      <button className="desk-link" type="button" aria-pressed={json} onClick={() => setJson(v => !v)}><FileJson2 size={17}/>{json ? 'Ver resumo' : 'Ver JSON'}</button>
    </div>
    <code>GET {run.path}</code>
    {json ? <pre><code>{JSON.stringify(run.body, null, 2)}</code></pre> :
      run.status === 200 && run.body.length > 0 ? <table>
        <caption>{run.body.length} {run.body.length === 1 ? 'chamado' : 'chamados'}</caption>
        <thead><tr><th>ID</th><th>Status</th><th>Categoria</th><th>Prioridade</th></tr></thead>
        <tbody>{run.body.map(row => <tr key={row.id}><th scope="row">#{row.id}</th><td>{row.status}</td><td>{row.categoria}</td><td>{row.prioridade}</td></tr>)}</tbody>
      </table> : <p className="case-callout">{summary(run)}</p>}
    {run.status === 400 && <p>O servidor recusou o valor. Corrija o parâmetro indicado e repita o teste.</p>}
    {run.status === 200 && !run.body.length && <p>A consulta foi aceita. Nenhum dado combina com todas as condições.</p>}
  </section>;
}

function Comparison({ item, record }: Pick<Session, 'item'|'record'>) {
  const pair = evidence(item, record);
  return <section className="comparison">
    <h2><FlaskConical size={19}/> Comparação</h2>
    {pair.map((run, i) => <div key={i} className="comparison-row">
      <b>{i ? 'B' : 'A'}</b>
      <span>{item.actions[i]}{run && <code>GET {run.path}</code>}</span>
      {run ? <strong>HTTP {run.status} · {summary(run)}</strong> : <small>Pendente</small>}
    </div>)}
    {pair.every(Boolean) && <div className="case-callout">
      <strong>{record.prediction === item.correct ? 'Sua hipótese se confirmou.' : 'A resposta mudou a previsão.'}</strong>
      <p>{item.compare}</p>
    </div>}
  </section>;
}

function Bench({ item, record, change, move }: Session) {
  const [error, setError] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const pair = evidence(item, record);
  const current = record.history.length ? resultFor(record.history[0]) : undefined;
  const done = pair.every(Boolean);
  const independent = item.id === 'prioridade';
  const populate = (path: string) => {
    change({ input: path }); setError(''); input.current?.focus();
  };
  function send() {
    const result = simulate(record.input);
    if ('problem' in result) { setError(result.problem || 'Confira o caminho.'); input.current?.focus(); return; }
    setError('');
    const next = remember(item, record, result);
    change(next);
    setAnnouncement('HTTP ' + result.status + ' · ' + summary(result) + (evidence(item, next).every(Boolean) ? '. Par de consultas completo.' : ''));
  }
  const presets = <div className="query-choices">
    {item.pair.map((path, i) => <button key={path} type="button" onClick={() => populate(path)}>
      <b>{i ? 'B' : 'A'}</b> {item.actions[i]} {pair[i] && <Check size={15} aria-label="Já executada" />}
    </button>)}
  </div>;
  return <>
    <section className="bench">
      <h2><Terminal size={20}/> Bancada de API</h2>
      <p>Previsão inicial · {item.options[record.prediction!]}</p>
      <p>{independent ? 'Monte A com os chamados abertos de rede. Em B, acrescente apenas prioridade=alta. Use ? antes do primeiro parâmetro e & entre os seguintes.' :
        'Escolha A e clique em Enviar. Depois carregue B e envie de novo. Compare o que mudou. Você também pode editar o caminho.'}</p>
      {independent ? <details><summary>Preciso de uma pista para montar as consultas</summary>{presets}</details> : presets}
      <form onSubmit={e => { e.preventDefault(); send(); }}>
        <label htmlFor="request-path">Caminho e parâmetros</label>
        <div className="query-line"><code>GET</code>
          <input ref={input} id="request-path" autoComplete="off" spellCheck={false} autoCapitalize="none" value={record.input} maxLength={pathLimit}
            aria-invalid={Boolean(error)} aria-describedby="query-help" onChange={e => { change({ input: e.target.value }); setError(''); }} />
          <button className="desk-btn" type="submit"><Send size={16}/> Enviar</button>
        </div>
        <small id="query-help">{error || 'Simulação local. Use só os dados fictícios da oficina.'}</small>
        <span className="desk-sr" role="status">{error || announcement}</span>
      </form>
      {current && <Response run={current} />}
      {record.history.length > 0 && <details><summary>Histórico de consultas ({record.history.length})</summary>
        <p>O par de referência e até oito variações diferentes ficam disponíveis. Selecione uma para editar.</p>
        {record.history.map(path => <button type="button" className="history-run" key={path} onClick={() => populate(path)}>
          <code>{path}</code><small>HTTP {resultFor(path).status}</small>
        </button>)}
      </details>}
    </section>
    <Comparison item={item} record={record} />
    {done ? <button className="desk-btn" onClick={() => move(2)}>Ir para a revisão <ArrowRight size={17}/></button> :
      <p>Falta enviar {pair[0] ? 'a consulta B' : pair[1] ? 'a consulta A' : 'as consultas A e B'} para abrir a revisão.</p>}
  </>;
}

function Review({ item, record, change, move }: Session) {
  const [warning, setWarning] = useState('');
  const ready = canFinish(item, record);
  const next = cases[cases.indexOf(item) + 1];
  const completed = Boolean(record.completedAt);
  return <>
    <Comparison item={item} record={record}/>
    <details className="trace-source">
      <summary>Seguir a regra no C#</summary>
      <pre><code>{item.id === 'vazio'
        ? 'if (categoria != null && categoria != "rede" && categoria != "acesso")\n{\n    return Results.BadRequest(new { erro = "Use rede ou acesso em categoria." });\n}'
        : 'bool atendeStatus = status == null || chamado.Status == status;\nbool atendeCategoria = categoria == null || chamado.Categoria == categoria;\nif (atendeStatus && atendeCategoria)\n{\n    selecionados.Add(chamado);\n}'}</code></pre>
      <p>{item.trace}</p>
      <a className="desk-link" href={kit + 'Chamados.cs'} download><Code2 size={17} /> Baixar Chamados.cs</a>
    </details>
    <section className="review-card">
      <h2><ClipboardCheck size={19}/> Revisão com a equipe</h2>
      <fieldset><legend>{item.challenge}</legend>
        {item.transfer.map((option, i) => <label key={option}>
          <input type="radio" name="transfer" checked={record.review === i} onChange={() => { change({ review: i, completedAt: undefined }); setWarning(''); }}/>{option}
        </label>)}
      </fieldset>
      <div role="status">{record.review !== null && <p className="case-callout">{item.feedback[record.review]}</p>}</div>
      <label htmlFor="conclusion"><b>Minha conclusão</b><span>{item.explain}</span></label>
      <textarea id="conclusion" value={record.note} rows={5} maxLength={3000} placeholder="O que observei, como testei e o que ainda falta confirmar…"
        onChange={e => { change({ note: e.target.value, completedAt: undefined }); setWarning(''); }}/>
      <small>O site confere as consultas e a resposta de revisão. Você avalia sua explicação. Se editar a conclusão, registre o caso de novo.</small>
      {completed && <div className="case-callout" role="status"><strong>Investigação registrada.</strong><p>{item.next}</p></div>}
      {warning && <p role="alert" className="case-callout">{warning}</p>}
      <div className="review-actions">
        {!completed && <button type="button" className="desk-btn" onClick={() => {
          if (!ready) { setWarning(record.review !== item.answer ? 'Confira a pergunta de revisão antes de concluir.' : 'Escreva sua conclusão para registrar a investigação.'); return; }
          change({ completedAt: new Date().toISOString() });
        }}><CircleCheck size={17}/> Registrar investigação</button>}
        <button type="button" className="desk-btn quiet" onClick={() => downloadReport(item, record)}><Download size={17}/> {completed ? 'Baixar spike (.md)' : 'Baixar rascunho (.md)'}</button>
        {completed && <a className="desk-btn" href={next ? caseHref(next) : base + '?visao=projeto'}>{next ? 'Próximo caso' : 'Abrir meu projeto'} <ArrowRight size={16}/></a>}
      </div>
      <p>Uma spike é uma investigação curta que ajuda a decidir o próximo passo. O arquivo inclui suas consultas, as respostas e a conclusão.</p>
      <button className="desk-link" onClick={() => move(1)}>Voltar à bancada</button>
    </section>
  </>;
}

function Support({ item, record }: Pick<Session,'item'|'record'>) {
  const pair = evidence(item, record);
  const checklist = [
    ['Fazer uma previsão', record.prediction !== null], ['A · ' + item.actions[0], !!pair[0]],
    ['B · ' + item.actions[1], !!pair[1]], ['Resolver a revisão', record.review === item.answer], ['Registrar a conclusão', !!record.completedAt],
  ] as const;
  return <aside className="case-support">
    <section className="desk-panel">
      <h2><ClipboardCheck size={19}/> Critérios de conclusão</h2>
      <ul>{checklist.map(([label, done]) => <li key={label}>{done ? <CircleCheck aria-label="Feito" size={17}/> : <CircleDashed aria-label="Pendente" size={17}/>}{label}</li>)}</ul>
    </section>
    <section className="desk-panel support-tools">
      <h2><BookOpen size={18}/> Material de apoio</h2>
      <details><summary>Contrato OpenAPI · {version}</summary>
        <p>Na documentação da API, procure a operação <code>GET /chamados</code>. No Swagger, abra essa operação e localize <b>Parameters</b> para ver as entradas aceitas.</p>
        {operation.parameters.map(p => <p key={p.name}><b>{p.name}</b> · {p.schema.enum.join(' ou ')}. {p.description}</p>)}
        <p>Em <b>Responses</b>, veja o que a API devolve. Cada item tem id, status, categoria e prioridade. Compare esses campos com as entradas.</p>
        <a className="desk-link" download href={kit + 'openapi.json'}><Download size={16}/> Baixar contrato</a>
      </details>
      <details><summary>Repetir no Bruno</summary>
        <p>Baixe e extraia o kit. Com o SDK .NET 10, abra o terminal na pasta de Chamados.cs e execute</p>
        <pre><code>dotnet run --file Chamados.cs -- --urls http://127.0.0.1:5081</code></pre>
        <p>Deixe o terminal aberto. No Bruno, abra a coleção da pasta <b>Bruno</b>. Envie os pedidos {caseNumber(item)}-A e {caseNumber(item)}-B e compare a aba de testes com a bancada.</p>
        <a className="desk-link" href={apiHref + '&parte=criar'}>Ver a aula de C# <ArrowUpRight size={15}/></a>
      </details>
      <a className="desk-link" download href={kit + 'plantao-bruno.zip'}><Download size={16}/> Kit Bruno e .NET (.zip)</a>
      <a className="desk-link" href={apiHref}>Meu primeiro pedido <ArrowUpRight size={15}/></a>
    </section>
  </aside>;
}

function Workspace({ item }: {item: Case}) {
  const desk = useDesk();
  const failed = useStorageWarning();
  const record = desk.records[item.id] ?? fresh(item);
  const [step, setStep] = useState(() => evidence(item, record).every(Boolean) ? 2 : record.prediction === null ? 0 : 1);
  const focus = useRef<HTMLDivElement>(null);
  const available = record.prediction === null ? 0 : evidence(item, record).every(Boolean) ? 2 : 1;
  const active = Math.min(step, available);
  function move(value: number) {
    setStep(value);
    requestAnimationFrame(() => { focus.current?.focus({preventScroll:true}); focus.current?.scrollIntoView({block:'start'}); });
  }
  function change(patch: Partial<RecordData>) {
    const current = readDesk();
    const updated = { ...(current.records[item.id] ?? fresh(item)), ...patch };
    writeDesk({ ...current, last: item.id, records: { ...current.records, [item.id]: updated } });
  }
  const props = {item, record, change, move};
  useEffect(() => { document.title = item.title + ' · Curva Aberta'; }, [item]);
  return <article className="desk case-desk">
    <div className="case-switch">
      <a className="desk-link" href={base + '?visao=projeto#investigacoes'}><Inbox size={17}/> Chamados</a>
      <nav aria-label="Escolher investigação">{cases.map(c => <a key={c.id} href={caseHref(c)} aria-current={c === item ? 'page' : undefined} title={c.title}>{desk.records[c.id]?.completedAt && <Check size={15} />}Caso {caseNumber(c)}</a>)}</nav>
    </div>
    <header className="case-heading">
      <div><span>{item.level} · {item.topic}</span><Clock3 size={15}/> {item.minutes} min</div>
      <h1>{item.title}</h1><p>{item.brief}</p>
    </header>
    <nav className="case-steps" aria-label="Etapas da investigação">
      {stages.map((stage, i) => {
        const Icon = icons[i];
        return <button key={stage} aria-current={active === i ? 'step' : undefined} type="button" disabled={available < i} onClick={() => move(i)}>
          <Icon size={18}/>{stage}
        </button>;
      })}
    </nav>
    {failed && <p className="case-callout" role="alert">O navegador bloqueou o salvamento. <a href="#guardar-estudo">Exporte o estudo</a> antes de sair.</p>}
    <div className="desk-columns case-grid">
      <div tabIndex={-1} ref={focus} className="case-main" aria-label={stages[active]} role="region">
        {active === 0 ? <Prediction key={record.prediction ?? "new"} {...props}/> : active === 1 ? <Bench {...props}/> : <Review {...props}/>}
      </div>
      <Support item={item} record={record}/>
    </div>
  </article>;
}

export default function Investigation() {
  const [id] = useUrlFilter('caso', '', cases.map(c => c.id));
  const [initial] = useState(() => suggestedCase(readDesk()));
  return <Workspace key={id} item={cases.find(c => c.id === id) ?? initial} />;
}
