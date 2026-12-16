import ReviewLesson from './ReviewLesson';
import { lazy, useEffect, useRef, useState } from 'react';
import { missions, diagnostic, type Question } from './data/formation';
import { canComplete, completeMission, emptyGuidedAttempt, formationEvent, freshAttempt, readFormation, saveFormation, recommendedLesson, suggestedMission, type Attempt, type FormationProgress, type GuidedAttempt } from './formationProgress';
import { readStudio } from './studioProgress';
import { recommendations } from './adaptiveStudy';
import { recordGuidedPractice } from './guidedPractice';
import GuidedCourse, { guidedHref } from './GuidedCourse';
import CourseOverview, { StudyProject } from './CourseOverview';
import StudyCode from './StudyCode';
import { guidedIds } from './data/guidedCourse';
import StudyFocus from './StudyFocus';
import StudyResume from './StudyResume';
import './formation.css';
import './guided-course.css';
import './learning.css';
const CodeStudio = lazy(() => import('./CodeStudio'));
const Reinforcement = lazy(() => import('./Reinforcement'));
const ProfessionalLab = lazy(() => import('./ProfessionalLab.tsx'));
const DailyPlan = lazy(() => import('./DailyPlan'));
const base = import.meta.env.BASE_URL;
const href = (view: string, id?: string) => `${base}?visao=${view}${id ? `&missao=${id}` : ''}`;
const sections = ['Ler o código', 'Prever e conferir', 'Executar e modificar', 'Explicar'];
function ReadingDesk({ code, highlight }: { code: string; highlight: boolean }) {
  return (
    <div className="reading-desk">
      <div className="reading-desk-title">Código para investigar</div>
      <StudyCode code={code} label="Código com números de linha" highlight={highlight} />
      <p>Leia na ordem. Identifique os dados de entrada e o resultado de cada trecho.</p>
    </div>
  );
}
function ExecutionWalkthrough() {
  const [position,setPosition]=useState(0);
  const trace=[
    ['Antes de executar','Ainda não declarada','Ainda não declarada','Nenhuma','Comece sem valores. Avance uma instrução por vez.'],
    ['int abertas = 3;','3','Ainda não declarada','Nenhuma','A primeira instrução declara abertas e guarda 3.'],
    ['int novas = 2;','3','2','Nenhuma','Agora novas guarda 2. abertas continua com 3.'],
    ['Console.WriteLine(abertas + novas);','3','2','5','A expressão calcula 3 + 2. WriteLine mostra 5; nenhuma variável recebe esse resultado.'],
    ['Console.WriteLine(abertas);','3','2','5, depois 3','A última instrução lê abertas, que ainda guarda 3.']
  ];
  const row=trace[position];
  return <section className="execution-walkthrough"><h3>Acompanhe os valores</h3><p>Passo a passo deste exemplo. Execute o C# no seu computador para comparar.</p><p><strong>Passo {position} de 4:</strong> <code>{row[0]}</code></p><dl className="execution-values"><div><dt>abertas</dt><dd>{row[1]}</dd></div><div><dt>novas</dt><dd>{row[2]}</dd></div><div><dt>Saída acumulada</dt><dd>{row[3]}</dd></div></dl><p aria-live="polite">{row[4]}</p><button disabled={position===0} onClick={()=>setPosition(p=>p-1)}>Voltar uma linha</button><button disabled={position===4} onClick={()=>setPosition(p=>p+1)}>Avançar uma linha</button><button onClick={()=>setPosition(0)}>Recomeçar rastreamento</button></section>;
}
function Questions({ questions, answers, checked, onChange, onCheck }: {questions:Question[]; answers:Record<string,number>;checked:boolean;onChange:(i:number,v:number)=>void;onCheck:()=>void}) {
  return <div className="formation-questions">{questions.map((q,i)=><fieldset key={q.prompt}><legend>{q.prompt}</legend>{q.context&&<pre tabIndex={0} aria-label="Exemplo para analisar"><code>{q.context}</code></pre>}{[...q.options,'Ainda não sei'].map((option,k)=>{const value=k===q.options.length?-1:k;return <label key={option}><input type="radio" name={`question-${i}`} checked={answers[i]===value} onChange={()=>onChange(i,value)}/><span>{option}</span></label>;})}{checked&&<p className="formation-feedback" role="status"><strong>{answers[i]===q.correct?'Você identificou a ideia. ':'Vamos conferir. '}</strong>{q.feedback[answers[i]] || 'Observe o exemplo e compare uma alternativa por vez. Você pode tentar novamente.'}</p>}</fieldset>)}<button className="formation-primary" onClick={onCheck}>Conferir meu raciocínio</button></div>;
}
export default function Formation({view}:{view:string}) {
  const [progress,setProgress]=useState(readFormation);
  const [notice,setNotice]=useState('');
  const [showHint,setShowHint]=useState(false),[showExpected,setShowExpected]=useState(false),[diagnosticChecked,setDiagnosticChecked]=useState(false);
  const title=useRef<HTMLHeadingElement>(null);
  const search = new URLSearchParams(location.search);
  const id = search.get('missao');
  const lessonIndex = Number(search.get('inicio')) - 1;
  const lessonId = view === 'formacao' && search.has('inicio') ? guidedIds[lessonIndex] ?? guidedIds[0] : undefined;
  const mission=missions.find(m=>m.id===id);
  const record=mission ? progress.attempts[mission.id]||freshAttempt() : freshAttempt();
  useEffect(()=>{const refresh=()=>setProgress(readFormation());window.addEventListener('pageshow',refresh);window.addEventListener('storage',refresh);window.addEventListener('curva-aberta-backup-restored',refresh);window.addEventListener(formationEvent,refresh);return()=>{window.removeEventListener('pageshow',refresh);window.removeEventListener('storage',refresh);window.removeEventListener('curva-aberta-backup-restored',refresh);window.removeEventListener(formationEvent,refresh);};},[]);
  useEffect(()=>{if(mission){const p=readFormation();if(p.last!==mission.id)saveFormation({...p,last:mission.id});}},[mission?.id]);

  function persist(p:FormationProgress) {setProgress(p); const ok=saveFormation(p);setNotice(ok?'Salvo neste navegador.':'Disponível apenas nesta visita: o armazenamento está bloqueado. Exporte seu estudo antes de sair.');return ok;}
  function change(patch:Partial<Attempt>) {if(mission)persist({...progress,last:mission.id,attempts:{...progress.attempts,[mission.id]:{...record,...patch}}});}
  function step(n:number) {change({step:n});setShowHint(false);setShowExpected(false);setTimeout(()=>title.current?.focus(),0);}
  const legacy=<details className="formation-legacy"><summary>Meus estudos anteriores</summary><p>Seus registros continuam intactos. As entregas anteriores não viram automaticamente competências novas.</p><StudyResume onOpenModule={id=>{location.href=`${base}?modulo=${id}`;}} onOpenLabStep={index=>{location.href=`${base}?modulo=09&etapa=${index+1}`;}} onOpenAutonomy={()=>{location.href=`${base}?laboratorio=autonomia`;}}/></details>;
  if (view === 'plano') return <DailyPlan progress={progress} />;
  if (view === 'simulador') return <ProfessionalLab />;
  if (view === 'reforco') return <Reinforcement progress={progress} lessonId={guidedIds[lessonIndex]} />;
  if (view === 'editor') return <CodeStudio lessonId={guidedIds[lessonIndex] ?? readStudio().lastLesson ?? recommendedLesson(progress) ?? guidedIds[0]} />;
  if (lessonId) {
    const issue = recommendations(progress).find(item => item.id === lessonId);
    const updateLesson = (patch: Partial<GuidedAttempt>) => {
      const current = readFormation();
      const prior = current.lessons[lessonId];
      const checked = patch.checked || patch.predictionChecked
        || (patch.build?.checked && !prior?.build?.checked)
        || (patch.review?.checked && !prior?.review?.checked);
      const checkTime = checked ? { lastCheckedAt: new Date().toISOString() } : {};
      persist({
        ...current,
        lastLesson: lessonId,
        lessons: { ...current.lessons, [lessonId]: { ...emptyGuidedAttempt, ...prior, ...patch, ...checkTime } },
      });
    };
    if (search.get('revisao') === '1') return <ReviewLesson key={lessonId} id={lessonId}
      attempt={progress.lessons[lessonId] ?? emptyGuidedAttempt} change={updateLesson} />;
    return (
      <GuidedCourse
        key={lessonId}
        issue={issue}
        id={lessonId}
        attempt={progress.lessons[lessonId] ?? emptyGuidedAttempt}
        change={updateLesson}
        record={() => {
          const current = readFormation();
          const completed = recordGuidedPractice(current, lessonId);
          if (completed !== current) persist(completed);
        }}
      />
    );
  }
  if (view === 'diagnostico') {
    const starting = diagnostic.every((_, i) => progress.diagnostic[i] === -1);
    const next = suggestedMission(progress);
    return <section className="formation formation-narrow">
      <a href={href('hoje')}>Voltar ao início</a>
      <h1>Encontre seu ponto de partida</h1>
      <p>É seu primeiro contato com código? Pode ir direto à primeira experiência.</p>
      <a className="formation-primary" href={guidedHref('I01')}>Começar do zero</a>
      <h2>Já estudou um pouco?</h2>
      <p>Experimente quatro situações. Marque “Ainda não sei” quando precisar. Você pode refazer quando quiser.</p>
      <Questions questions={diagnostic} answers={progress.diagnostic} checked={diagnosticChecked}
        onChange={(i, v) => {
          persist({ ...progress, diagnostic: { ...progress.diagnostic, [i]: v } });
          setDiagnosticChecked(false);
        }} onCheck={() => setDiagnosticChecked(true)} />
      {diagnosticChecked && <aside className="formation-feedback">
        {starting ? <>
          <h2>Comece com uma mensagem</h2>
          <a href={guidedHref('I01')}>Abrir a primeira aula de C#</a>
        </> : <>
          <h2>{diagnostic.every((q, i) => progress.diagnostic[i] === q.correct) ? 'Agora experimente na prática' : 'Seu próximo passo sugerido'}</h2>
          <p>{next.outcome} O diagnóstico não conclui aulas por você.</p>
          <a className="formation-primary" href={href('formacao', next.id)}>Praticar · {next.title}</a>
        </>}
      </aside>}
      <p role="status">{notice}</p>
    </section>;
  }
  if (view === 'projeto') return <StudyProject progress={progress}>{legacy}</StudyProject>;
  if(mission&&view==='formacao')return <section className="formation formation-lesson"><aside className="formation-sidebar"><a href={href('formacao')}>Ver a formação</a><details><summary>Práticas disponíveis</summary><nav aria-label="Missões">{missions.map(m=><a key={m.id} href={href('formacao',m.id)} aria-current={m.id===mission.id?'page':undefined}>{m.id} · {m.title}</a>)}</nav></details><p>Uma prática por vez.<br/>Você pode voltar e consultar.</p><a href={guidedHref(mission.id === 'C02' ? 'U08A' : mission.id === 'C03' ? 'U06' : 'I01')}>{mission.id === 'C02' ? 'Rever entrada e conversão' : mission.id === 'C03' ? 'Aprender condições do começo' : 'Começar do zero'}</a></aside><article className="formation-work"><header><p className="formation-kicker">{mission.subtitle}</p><h1 ref={title} tabIndex={-1}>{mission.title}</h1><p>{mission.outcome}</p><div className="formation-position"><span>Passo {record.step+1} de {sections.length}</span><span>{record.completedAt?'Prática registrada por você':'Em aprendizagem'}</span></div></header><nav className="formation-steps" aria-label="Passos da aula">{sections.map((name,i)=><button key={name} aria-current={record.step===i?'step':undefined} onClick={()=>step(i)}>{i+1}. {name}</button>)}</nav>
    {record.step===0&&<section><h2>O problema de hoje</h2><p className="formation-problem">{mission.problem}</p><p><strong>Antes desta aula:</strong> {mission.before}</p><ReadingDesk code={mission.code} highlight={mission.id !== 'H01'} /><aside className="formation-reading-prompt"><h3>Antes de consultar a explicação</h3><p>{mission.id==='H01'?'Localize a requisição, o status e o corpo da resposta. O que cada parte permite concluir?':'Aponte uma instrução que altera um valor e outra que apenas mostra ou consulta um resultado. O que você espera observar?'}</p><button className="formation-primary" onClick={()=>step(1)}>Registrar minha previsão</button></aside><details><summary>Preciso aprender com a explicação primeiro</summary><p>Use este apoio quando precisar. Depois teste seu entendimento na variação da prática.</p><ol className="formation-explanation">{mission.explanation.map(line=><li key={line}>{line}</li>)}</ol></details></section>}
    {record.step===1&&<section><h2>Faça uma previsão antes de executar</h2><p>Escolha e confira. Se a previsão divergir, a explicação aponta o conceito a retomar.</p><ReadingDesk code={mission.code} highlight={mission.id !== 'H01'} /><Questions questions={mission.questions} answers={record.answers} checked={record.checked} onChange={(i,v)=>change({answers:{...record.answers,[i]:v},checked:false})} onCheck={()=>change({checked:true})}/>{record.checked&&mission.id==='C01'&&<ExecutionWalkthrough/>}{record.checked&&<details><summary>Entender o resultado, trecho por trecho</summary><ol className="formation-explanation">{mission.explanation.map(line=><li key={line}>{line}</li>)}</ol></details>}<button onClick={()=>step(2)}>Abrir a prática</button></section>}
    {record.step===2&&<section><h2>Execute e observe</h2>{mission.id!=='H01'?<details className="formation-setup"><summary>Preparar meu ambiente e resolver erros de execução</summary><p>Use um computador com o SDK .NET 10. No terminal, rode <code>dotnet --info</code>. O editor sozinho não instala o SDK.</p><p>Se não houver SDK: <a href="https://dotnet.microsoft.com/pt-br/download/dotnet/10.0" target="_blank" rel="noopener noreferrer">baixar SDK .NET 10 no site oficial (nova aba)</a>. Após instalar, reabra o terminal.</p><pre><code>{'dotnet new console -n MesaAtendimento\ncd MesaAtendimento\ndotnet run'}</code></pre><p>Abra Program.cs dessa pasta. Substitua o exemplo inicial pelo código da aula. Se “não encontrou projeto” aparecer, entre na pasta que contém MesaAtendimento.csproj. Se aparecer um erro de compilação, confira o arquivo e a linha indicados, incluindo aspas, chaves e ponto e vírgula.</p></details>:<aside className="formation-feedback"><p>O exemplo da primeira tela é uma representação. Este kit permite fazer as chamadas reais localmente com Python 3.</p><a className="formation-primary" download href={`${base}formacao/mesa-http.zip`}>Baixar kit HTTP local</a><a href={`${base}formacao/LEIA-ME.md`}>Instruções e solução de problemas</a></aside>}<ol className="formation-explanation">{mission.steps.map(s=><li key={s}>{s}</li>)}</ol><h3>Investigue uma falha</h3><p>{mission.bug}</p><button aria-expanded={showHint} onClick={()=>setShowHint(v=>!v)}>Preciso de uma pista</button>{showHint&&<p className="formation-feedback">{mission.hint}</p>}<h2>Agora mude a situação</h2><p>{mission.variation}</p><button aria-expanded={showExpected} onClick={()=>setShowExpected(v=>!v)}>Comparar com os resultados esperados</button>{showExpected&&<p className="formation-feedback">{mission.expected}</p>}<p>Consultar é permitido. Depois feche a solução e tente explicar ou reconstruir o trecho que precisou de apoio.</p><button className="formation-primary" onClick={()=>step(3)}>Registrar o que consegui demonstrar</button></section>}
    {record.step===3&&<section><h2>Explique mostrando seu trabalho</h2><p>{mission.defense}</p><p>Comece com: “Entrou…, a regra fez…, saiu…”. Aponte uma evidência. Você pode falar em voz alta; esta página não grava áudio.</p><label className="formation-note">Minha evidência ou dúvida (opcional)<textarea maxLength={8000} rows={5} value={record.note} onChange={e=>change({note:e.target.value})} placeholder="Ex.: o caso 30 revelou o erro. Ainda preciso entender…"/></label><p>Guarde um caminho de arquivo ou commit e o resultado observado, se ajudar. Não é necessário escrever um texto longo. Use apenas dados fictícios.</p><fieldset><legend>Minha autoavaliação da prática</legend>{mission.rubric.map((item,i)=><label key={item}><input type="checkbox" checked={record.checks[i]} onChange={e=>change({checks:record.checks.map((v,k)=>k===i?e.target.checked:v)})}/><span>{item}</span></label>)}</fieldset><p>O site confere as previsões; a execução e a explicação são declaradas por você. Peça revisão humana quando possível.</p>{!canComplete(mission.id,record)&&<p className="formation-feedback">Para registrar, confira as duas previsões e marque os critérios que sua prática demonstrou. <button onClick={()=>step(1)}>Retomar as previsões</button></p>}{record.completedAt&&!record.reviewing?<button onClick={()=>change({reviewing:true,answers:{},checked:false,checks:[false,false],step:0})}>Refazer com uma nova tentativa</button>:<button className="formation-primary" onClick={()=>{if(!canComplete(mission.id,record)){setNotice('Confira as previsões e os critérios antes de registrar.');return;}const p=record.completedAt?{...progress,attempts:{...progress.attempts,[mission.id]:{...record,reviewing:false,reviewedAt:new Date().toISOString()}}}:completeMission(progress,mission.id);persist(p);}}>{record.completedAt?'Registrar prática refeita':'Registrar prática demonstrada'}</button>}{record.completedAt&&<p className="formation-feedback">Prática registrada por autoavaliação. Sugestão: retomar uma variação em cerca de uma semana. Uma revisão pendente não bloqueia seu estudo.</p>}<a className="formation-next" href={href('formacao')}>Ver as práticas e escolher meu próximo passo</a></section>}
    <p role="status" className="formation-save">{notice}</p><details className="formation-reference"><summary>Material de apoio e modo foco</summary><a href={mission.source} target="_blank" rel="noopener noreferrer">{mission.sourceTitle} (nova aba)</a><p>Texto em português, leitura gratuita. Duração não confirmada; certificado não é requisito. Use para aprofundar o conceito desta aula. Fontes consultadas em 30/10/2026.</p><StudyFocus stepId={`formation-${mission.id}`} stepTitle={mission.title} suggestedGoal={mission.outcome}/></details>
  </article></section>;
  return <CourseOverview view={view} progress={progress} />;
}
