import Reasoning from './ReasoningPanel';
import { ArrowLeft, ArrowRight, ChevronLeft } from 'lucide-react';
import { builds } from './data/guidedBuild';
import BuildPanel from './BuildPanel';
import { apiHref } from './deskLinks';
import { evidence, solved } from './lessonReview';
import { useId, useRef, useState, type Ref } from 'react';
import {
  exampleCode, getGuidedLesson, getGuidedTitle, guidedGroups, guidedIds, references, setupLesson, type GuidedLesson,
} from './data/guidedCourse';
import StudyCode from './StudyCode';
import Execution from './Execution';
import LessonVideo from './LessonVideo';
import { CodeWalkthrough, FirstMessageExperiment, OutputPractice, RepairPractice } from './LessonWorkshop';
import { guidedWorkshops } from './data/guidedWorkshops';
import { hasGuidedWork, type GuidedAttempt, type GuidedStep } from './formationProgress';
import { canRecordGuidedPractice } from './guidedPractice';

const base = import.meta.env.BASE_URL;
export const pathHref = base + '?visao=formacao';
export const guidedHref = (id: string) => pathHref + '&inicio=' + (guidedIds.indexOf(id) + 1);
export const reviewHref = (id: string, fresh = false) => guidedHref(id) + '&revisao=1' + (fresh ? '&nova=1' : '');
export const guidedStepLabels: { id: GuidedStep; title: string }[] = [
  { id: 'exemplo', title: 'Entender' },
  { id: 'pratica', title: 'Praticar' },
  { id: 'explicacao', title: 'Explicar' },
];

function WorkedExample({ lesson }: { lesson: GuidedLesson }) {
  const [selection, setSelection] = useState('');
  const [inspected, setInspected] = useState<string | null>(null);
  const id = useId();
  const explore = lesson.explore;
  const selected = explore?.cases.find(item => item.value === selection);
  const revealed = selected && selection === inspected ? selected : undefined;
  const [position, setPosition] = useState(0);
  const trace = guidedWorkshops[lesson.id].trace;
  const step = trace[position];
  const lines = lesson.code.split('\n');

  return (
    <>
      <h3>Veja o código e o resultado</h3>
      <div className="course-example-grid">
        <div className="course-example-main">
          <figure className="study-console course-example">
            <figcaption><span className="study-file">Program.cs</span><span>Código do exemplo</span></figcaption>
            {lesson.input !== undefined && <p className="study-console-input">Entrada digitada <code>{JSON.stringify(lesson.input)}</code></p>}
            <StudyCode code={lesson.code} activeLine={step.line} />
            <div className="study-console-output">
              <span>Saída no console</span>
              <pre tabIndex={0} aria-label="Saída no console"><code>{lesson.output}</code></pre>
            </div>
          </figure>
          <h4>O que acontece ao executar?</h4>
          <p className="course-example-explanation">{lesson.explanation}</p>
        </div>
        <div className="course-example-notes">
          <section className="course-line-guide" aria-label="Ler o exemplo linha por linha">
            <h4>Linha por linha</h4>
            <div className="course-line-state" aria-live="polite" aria-atomic="true">
              <span className="course-line-label">Passo {position + 1} de {trace.length} · Linha {step.line}</span>
              {lines.length > 1 && <p className="course-line-snippet"><code>{lines[step.line - 1]}</code></p>}
              <p>{step.observation}</p>
            </div>
            {trace.length > 1 && <div className="course-line-controls">
              <button type="button" disabled={position === 0} onClick={() => setPosition(position - 1)} aria-label="Passo anterior"><ArrowLeft size={17} aria-hidden="true"/> Anterior</button>
              <button type="button" disabled={position === trace.length - 1} onClick={() => setPosition(position + 1)} aria-label="Próximo passo">Próximo <ArrowRight size={17} aria-hidden="true"/></button>
            </div>}
          </section>
        </div>
      </div>

      <Execution key={"execution-" + lesson.id} lesson={lesson} />
      {explore && (
        <details className="course-disclosure">
          <summary>Mudar o valor e acompanhar o caminho</summary>
          <div className="course-experiment">
            <label htmlFor={id}>{explore.label}</label>
            <select id={id} value={selection} onChange={event => { setSelection(event.target.value); setInspected(null); }}>
              <option value="">Escolha um caso</option>
              {explore.cases.map(item => <option key={item.value} value={item.value}>{item.value}</option>)}
            </select>
            {selected && (
              <>
                <StudyCode code={exampleCode(lesson.code, explore.replace, selected)} activeLine={revealed?.line} />
                <p>Que saída você espera para esse caso?</p>
                <button type="button" onClick={() => setInspected(selection)} disabled={Boolean(revealed)}>Conferir o caminho</button>
              </>
            )}
            <div role="status" aria-live="polite">
              {revealed && (
                <div className="course-feedback">
                  <p><strong>Saída ilustrada</strong></p>
                  <pre><code>{revealed.output}</code></pre>
                  <p className="course-meta">Linha {revealed.line} em destaque</p>
                  <p>{revealed.reason}</p>
                </div>
              )}
            </div>
          </div>
        </details>
      )}
    </>
  );
}

function StudyHelp({ lesson }: { lesson: GuidedLesson }) {
  const reference = references[lesson.reference ?? (lesson.id === 'I05' || lesson.id === 'I06' ? 'variables' : 'syntax')];
  return (
    <details className="course-disclosure course-help">
      <summary>Estou com dificuldade na leitura</summary>
      <p><strong>Antes desta aula</strong><br />{lesson.before}</p>
      <p>{lesson.challengeSteps ? 'Para se organizar, estime 10 a 15 minutos para estudar o exemplo e 20 a 35 para construir e testar o programa.' : 'Para se organizar, estime 5 a 10 minutos para estudar o exemplo e 10 a 20 para experimentar e explicar. Você pode fazer as partes em momentos diferentes.'}</p>
      {lesson.reviewLesson && <p><a href={guidedHref(lesson.reviewLesson)}>Voltar à aula “{getGuidedLesson(lesson.reviewLesson)?.title}”</a></p>}
      {lesson.terms && (
        <dl className="course-terms">{lesson.terms.map(term => (
          <div key={term.term}><dt>{term.term}</dt><dd>{term.meaning}</dd></div>
        ))}</dl>
      )}
      <p>{lesson.mistake}</p>
      <p>{reference.use} <a href={reference.url} target="_blank" rel="noopener noreferrer">{reference.title} (Microsoft Learn, nova aba)</a></p>
    </details>
  );
}

function ReadingText({ text }: { text: string }) {
  return <>{text.split(/(`[^`]+`)/g).map((part, index) =>
    part.startsWith('`') ? <code key={index}>{part.slice(1, -1)}</code> : part
  )}</>;
}

function Understand({ lesson, heading }: { lesson: GuidedLesson; heading: Ref<HTMLHeadingElement> }) {
  const reading = lesson.paragraphs.map((paragraph, index) => ({ paragraph, title: lesson.readingTitles?.[index] }));
  return (
    <div className="course-understand">
      <div className="course-reading">
        <h2 ref={heading} tabIndex={-1}>Entenda com um exemplo</h2>
        {reading.slice(0, 1).map(({ paragraph, title }) => <div className="course-reading-block" key={paragraph}>
          {title && <h3>{title}</h3>}
          <p><ReadingText text={paragraph} /></p>
        </div>)}
      </div>
      <div className="course-workspace">
        <WorkedExample lesson={lesson} />
      </div>
      <div className="course-reading course-reading-followup">
        {reading.slice(1).map(({ paragraph, title }) => <div className="course-reading-block" key={paragraph}>
          {title && <h3>{title}</h3>}
          <p><ReadingText text={paragraph} /></p>
        </div>)}
        <StudyHelp lesson={lesson} />
      </div>
    </div>
  );
}

function Practice({ lesson, attempt, change, heading }: {
  lesson: GuidedLesson;
  attempt: GuidedAttempt;
  change: (patch: Partial<GuidedAttempt>) => void;
  heading: Ref<HTMLHeadingElement>;
}) {
  const feedback = attempt.checked && attempt.answer !== null ? lesson.feedback[attempt.answer] : undefined;
  return (
    <>
      <h2 ref={heading} tabIndex={-1}>Comece com uma questão guiada</h2>
      {lesson.questionCode && <StudyCode code={lesson.questionCode} label="Código do exercício" />}
      {!lesson.questionCode && lesson.id !== 'I01' && <details className="course-disclosure question-reference" open={['I02', 'I03', 'M02'].includes(lesson.id)}>
        <summary>Consultar o código do exemplo</summary>
        <StudyCode code={lesson.code} label="Código de referência da questão" />
      </details>}
      <fieldset className="course-options">
        <legend>{lesson.prompt}</legend>
        {lesson.options.map((option, i) => (
          <label key={option}>
            <input type="radio" name="guided-answer" checked={attempt.answer === i} onChange={() => change({ answer: i, checked: false })} />
            <span>{option}</span>
          </label>
        ))}
      </fieldset>
      <button className={feedback && attempt.answer === lesson.correct ? undefined : 'formation-primary'} disabled={attempt.answer === null} onClick={() => change({ checked: true })}>Conferir resposta</button>
      <div role="status" aria-live="polite">
        {feedback && (
          <p className={'course-feedback' + (attempt.answer === lesson.correct ? ' is-correct' : '')}>
            {feedback}
          </p>
        )}
      </div>
      <details className="course-disclosure course-help">
        <summary>Travei. Quero uma pista</summary>
        <p>{lesson.hint}</p>
        {lesson.hintDetail && <details className="course-disclosure"><summary>Ver o raciocínio passo a passo</summary><p>{lesson.hintDetail}</p></details>}
        {lesson.reviewLesson && <p><a href={guidedHref(lesson.reviewLesson)}>Rever a ideia necessária</a></p>}
      </details>
    </>
  );
}

function Explain({ lesson, heading }: { lesson: GuidedLesson; heading: Ref<HTMLHeadingElement> }) {
  return (
    <>
      <h2 ref={heading} tabIndex={-1}>{lesson.challengeSteps ? 'Construa o programa' : 'Tente em outro exemplo'}</h2>
      <p>{lesson.challenge}</p>
      {lesson.challengeCode && <StudyCode code={lesson.challengeCode} label="Código para explicar" />}
      {lesson.challengeSteps && (
        <>
          <ol className="course-instructions">{lesson.challengeSteps.map(step => <li key={step}>{step}</li>)}</ol>
          <p><a href={guidedHref(setupLesson.id)}>Rever como criar e rodar o projeto</a></p>
        </>
      )}
    </>
  );
}

function Setup({ step, heading }: { step: GuidedStep; heading: Ref<HTMLHeadingElement> }) {
  if (step === 'exemplo') {
    return (
      <>
        <h2 ref={heading} tabIndex={-1}>Prepare as ferramentas no Windows</h2>
        <p>O editor abre e salva arquivos de código. O terminal recebe comandos. O SDK .NET inclui as ferramentas que criam e executam o projeto C#.</p>
        <ol className="course-instructions">
          <li>No VS Code, abra uma pasta pessoal em <strong>Arquivo → Abrir Pasta</strong>. Em <strong>Terminal → Novo Terminal</strong>, abra o PowerShell.</li>
          <li>Digite <code>dotnet --list-sdks</code> e pressione Enter. Procure uma versão que comece com <code>10.0</code>.</li>
          <li>Se ela faltar, instale o <a href="https://dotnet.microsoft.com/pt-br/download/dotnet/10.0" target="_blank" rel="noopener noreferrer">SDK .NET 10 oficial (nova aba)</a>. Feche e reabra o terminal para repetir a conferência.</li>
        </ol>
        <details className="course-disclosure">
          <summary>O que é um projeto? E compilar?</summary>
          <p>Um projeto reúne arquivos de código e configurações. <code>Program.cs</code> é o texto que vamos editar. O arquivo <code>.csproj</code> guarda a configuração do projeto.</p>
          <p>Compilar transforma o código numa forma que o .NET pode executar. O compilador também aponta problemas como aspas ou parênteses faltando.</p>
        </details>
      </>
    );
  }

  if (step === 'pratica') {
    return (
      <>
        <h2 ref={heading} tabIndex={-1}>Crie e execute seu programa</h2>
        <p>No terminal da sua pasta de estudos, execute uma linha por vez. Se a subpasta já existir, escolha outro nome nos dois comandos.</p>
        <pre tabIndex={0} aria-label="Comandos no PowerShell"><code>{'dotnet new console -n MeuPrimeiroPrograma --framework net10.0\ncd MeuPrimeiroPrograma'}</code></pre>
        <p>O primeiro comando cria o projeto. O segundo entra na pasta dele. No editor, abra <code>Program.cs</code> dessa pasta, coloque o código abaixo e salve com <kbd>Ctrl</kbd> + <kbd>S</kbd>.</p>
        <StudyCode code={setupLesson.code} />
        <CodeWalkthrough code={setupLesson.code} trace={guidedWorkshops[setupLesson.id].trace} />
        <p>No terminal em que você entrou na pasta do projeto, digite <code>dotnet run</code>. Você deve ver:</p>
        <pre tabIndex={0} aria-label="Saída esperada"><code>{setupLesson.output}</code></pre>
        <details className="course-disclosure course-help">
          <summary>O que eu faço se der erro?</summary>
          <dl className="course-terms">
            <div><dt>“dotnet não é reconhecido”</dt><dd>Confira a instalação do SDK e abra outro terminal. Instalar o runtime, sozinho, não fornece as ferramentas de criação.</dd></div>
            <div><dt>“Não foi possível encontrar um projeto”</dt><dd>Use <code>dir</code> para ver seus arquivos. Entre na pasta que contém <code>MeuPrimeiroPrograma.csproj</code>.</dd></div>
            <div><dt>Erro em Program.cs</dt><dd>Confira a primeira linha indicada e, se necessário, a de cima. Veja se faltou uma aspa reta, um parêntese ou um ponto e vírgula.</dd></div>
            <div><dt>A saída ainda é a antiga</dt><dd>Salve a alteração, rode o comando de novo e confira se o terminal está dentro do projeto que você editou.</dd></div>
          </dl>
        </details>
      </>
    );
  }

  return (
    <>
      <h2 ref={heading} tabIndex={-1}>Edite, execute e explique</h2>
      <p>Troque a mensagem por outra de sua escolha. Altere <code>6 + 2</code> para <code>6 + 3</code>. Antes de rodar, escreva as duas linhas que espera ver.</p>
      <p>Salve, execute <code>dotnet run</code> e compare com a previsão. Localize a linha que calcula a soma e explique onde digitou o código e onde chamou a execução.</p>
    </>
  );
}

export default function GuidedCourse({ id, attempt, change, record, issue }: {
  issue?: import('./adaptiveStudy').Recommendation;
  id: string;
  attempt: GuidedAttempt;
  change: (patch: Partial<GuidedAttempt>) => void;
  record: () => void;
}) {
  const lesson = getGuidedLesson(id);
  const position = guidedIds.indexOf(id) + 1;
  const nextId = guidedIds[position];
  const heading = useRef<HTMLHeadingElement>(null);
  const noteId = useId();
  const [showNote, setShowNote] = useState(Boolean(attempt.note));
  const workshop = guidedWorkshops[id];
  const [previewStep, setPreviewStep] = useState<GuidedStep>('exemplo');
  const studying = hasGuidedWork(attempt);
  const [requested, setRequested] = useState<GuidedStep | undefined>(() => {
    const part = new URLSearchParams(location.search).get('parte');
    if (part === 'explicacao' && (attempt.completedAt || canRecordGuidedPractice(id, attempt))) return part;
    if (part === 'exemplo' || part === 'pratica') return part;
  });
  const step = requested ?? (studying ? attempt.step : previewStep);
  function clearRequest() {
    if (!requested) return;
    const url = new URL(location.href);
    url.searchParams.delete('parte');
    history.replaceState(history.state, '', url);
    setRequested(undefined);
  }

  function moveTo(next: GuidedStep) {
    clearRequest();
    setPreviewStep(next);
    if (studying) change({ step: next });
    requestAnimationFrame(() => heading.current?.focus());
  }

  function saveWork(patch: Partial<GuidedAttempt>) {
    clearRequest();
    change({ step, ...patch });
  }

  const canRecord = canRecordGuidedPractice(id, attempt);
  const first = id === 'I01';
  const build = builds[id];
  const reading = !lesson && attempt.setupMode === 'read';
  const guided = !lesson || (attempt.checked && attempt.answer === lesson.correct);
  const reviewing = Boolean(attempt.review && solved(id, attempt.review));
  const nextTitle = nextId ? getGuidedLesson(nextId)?.title ?? setupLesson.title : 'APIs do zero';
  return (
    <div className="lesson-layout">
    <article className="formation guided-course" data-step={step}>
      <div className="course-topline">
        <a href={pathHref}><ChevronLeft size={17} aria-hidden="true" /> Minha trilha</a>
        <span>Aula {position} de {guidedIds.length}</span>
      </div>
      <header className="course-title">
        <h1>{lesson?.title ?? setupLesson.title}</h1>
        {step === 'exemplo' && <p>{first ? 'Programar é dar instruções ao computador. Vamos testar uma?' : reading ? 'Acompanhe o código e descubra o que mudaria ao rodar outra versão.' : lesson?.goal ?? setupLesson.goal}</p>}
      </header>
      <nav className="course-steps" aria-label="Partes da aula">
        {guidedStepLabels.map((item, index) => (
          <button key={item.id} type="button" aria-current={item.id === step ? 'step' : undefined} onClick={() => moveTo(item.id)}>
            <span className="course-step-number" aria-hidden="true">{index + 1}</span>{build && item.id === 'explicacao' ? 'Escrever' : item.title}
          </button>
        ))}
      </nav>

      <section className={step === 'exemplo' && lesson ? 'course-lesson-content is-wide' : 'course-lesson-content'} aria-label={build && step === 'explicacao' ? 'Escrever' : guidedStepLabels.find(item => item.id === step)?.title}>
        {!lesson && <div className="mode-switch">
          <p><strong>Como quer praticar?</strong> Dá para estudar agora e voltar à instalação quando estiver no computador.</p>
          <div className="course-workshop-actions">
            <button aria-pressed={!reading} onClick={() => saveWork({ setupMode: 'run' })}>Usar o computador</button>
            <button aria-pressed={reading} onClick={() => saveWork({ setupMode: 'read' })}>Continuar sem instalar</button>
          </div>
        </div>}
        {!lesson && step === 'exemplo' && <Execution lesson={setupLesson} />}
        {!lesson && !reading && <Setup step={step} heading={heading} />}
        {reading && <>
          <h2 ref={heading} tabIndex={-1}>{step === 'exemplo' ? 'Do arquivo à tela' : step === 'pratica' ? 'Imagine a execução' : 'Explique a mudança'}</h2>
          {step === 'exemplo' && <>
            <p>No arquivo Program.cs você escreve e salva as instruções. No terminal, um espaço para digitar comandos, <code>dotnet run</code> pede ao .NET que prepare e execute o programa do projeto.</p>
            <StudyCode code={setupLesson.code}/>
            <CodeWalkthrough code={setupLesson.code} trace={workshop.trace}/>
            <p>Na tela aparecem duas linhas, primeiro “Meu primeiro programa” e depois o resultado da soma, 8.</p>
          </>}
          {step === 'explicacao' && <p>Imagine que trocou 6 + 2 por 6 + 3 no exemplo. O que é preciso fazer para a tela mostrar 9? Explique a diferença entre salvar e executar.</p>}
        </>}
        {lesson && step === 'exemplo' && (first ? <>
          <FirstMessageExperiment attempt={attempt} change={saveWork} heading={heading} onNext={() => moveTo('pratica')} />
          <details className="course-disclosure first-reading">
            <summary>Ver outro exemplo, linha por linha</summary>
            <Understand lesson={lesson} heading={null} />
          </details>
          <LessonVideo key={id} lessonId={id} />
        </> : <Understand lesson={lesson} heading={heading} />)}
        {step === 'exemplo' && <Reasoning key={"reasoning-" + id} id={id} difficulty={attempt.reasoning}
          suggested={issue?.source === 'reasoning'} onMiss={reasoning => change({ reasoning })} />}
        {step === 'exemplo' && !first && <LessonVideo key={id} lessonId={id} />}
        {lesson && step === 'pratica' && <Practice lesson={lesson} attempt={attempt} change={saveWork} heading={heading} />}
        {step === 'pratica' && (guided || Boolean(attempt.prediction)) && <OutputPractice task={workshop.task} attempt={attempt} change={saveWork} />}
        {lesson && step === 'explicacao' && (build ? <>
          <h2 ref={heading} tabIndex={-1}>{build.title}</h2>
          <BuildPanel id={id} attempt={attempt} change={saveWork} />
          <details className="course-disclosure build-extra"><summary>Mais um desafio para explicar</summary>
            <Explain lesson={lesson} heading={null} />
            <details className="course-disclosure"><summary>Conferir o desafio extra</summary><p className="course-answer">{lesson.answer}</p></details>
          </details>
        </> : <Explain lesson={lesson} heading={heading} />)}

        {issue && ((step === 'pratica' && ['question','prediction'].includes(issue.source)) || (step === 'explicacao' && issue.source === 'build')) &&
          <p><a className="course-text-link" href={base + '?visao=reforco&inicio=' + position}>Treinar com outro exemplo · {issue.skill}</a></p>}
        {step === 'explicacao' && (
          <>
            <p><a className="course-text-link" href={base + '?visao=editor&inicio=' + position}>Editar e executar o C# desta aula no navegador</a></p>
            <RepairPractice lessonId={id} repair={workshop.repair} attempt={attempt} change={saveWork} />
            <details className="course-disclosure" open={showNote} onToggle={event => setShowNote(event.currentTarget.open)}>
              <summary>{attempt.note ? 'Minha anotação' : 'Minha anotação (opcional)'}</summary>
              <label className="formation-note" htmlFor={noteId}>Minha explicação ou dúvida</label>
              <textarea id={noteId} rows={4} maxLength={2000} value={attempt.note} placeholder="Na linha… aconteceu… Eu conferi quando…" onChange={event => saveWork({ note: event.target.value })} />
              <p className="course-meta">Sua anotação fica neste navegador e entra na sua cópia de estudo.</p>
            </details>
            {!build && <details className="course-disclosure">
              <summary>Ver uma resposta para o desafio da aula</summary>
              <p className="course-answer">{reading ? 'Salve a mudança e execute o programa novamente. Só salvar deixa o resultado anterior na tela.' : lesson?.answer ?? 'O programa passa a mostrar a sua mensagem e o número 9. Você alterou e salvou o código no editor. No terminal, dotnet run compilou e executou a versão atual do projeto.'}</p>
              {lesson?.answerCode && <StudyCode code={lesson.answerCode} label="Uma solução possível" />}
            </details>}
            {attempt.completedAt
              ? <p className="course-feedback is-correct" role="status">✓ {build && !attempt.build?.passedCode ? 'Leitura registrada. Seu código ainda está em construção.' : attempt.setupMode === 'read' ? 'Leitura registrada. A execução no computador fica para depois.' : 'Prática registrada.'} {attempt.review?.proofs.length ? 'Revisão · ' + evidence(attempt.review).label : 'Agora tente um programa diferente sem consultar o exemplo.'}</p>
              : <p>{build && !attempt.build?.passedCode ? 'Você pode registrar a leitura e voltar ao código depois. O projeto só mostra a construção como testada quando o código passa na simulação.' : reading ? 'Registre a leitura. Esta opção não confirma que você executou C# no computador.' : lesson?.checkPrompt ?? (lesson ? 'Antes de registrar, explique com suas palavras qual linha produz o resultado e o que mudaria em outro caso.' : 'Registre quando tiver rodado o programa e conferido a sua alteração.')} O site confere a previsão. Você mesmo avalia sua explicação.</p>}
          </>
        )}
      </section>

      <div className="course-actions">
        {step === 'exemplo' && !first && <button className="formation-primary" onClick={() => moveTo('pratica')}>{lesson || reading ? 'Ir para a prática' : 'Criar meu programa'}</button>}
        {step === 'pratica' && (canRecord || attempt.completedAt) && <button className="formation-primary" onClick={() => moveTo('explicacao')}>{build ? 'Escrever meu código' : 'Ir para a explicação'}</button>}
        {step === 'explicacao' && !attempt.completedAt && (
          canRecord
            ? <button className="formation-primary" onClick={record}>{reading || (build && !attempt.build?.passedCode) ? 'Registrar minha leitura' : 'Registrar minha prática'}</button>
            : <button onClick={() => moveTo('pratica')}>{lesson ? 'Voltar e conferir a questão e a previsão' : 'Voltar e conferir a previsão'}</button>
        )}
        {step === 'explicacao' && attempt.completedAt && <>
          <a href={base + '?visao=plano'} className="course-text-link">Plano de hoje</a>
          <a href={reviewHref(id, reviewing)} className={reviewing ? 'course-text-link' : 'formation-primary'}>
            {reviewing ? 'Testar outra versão' : attempt.review ? 'Retomar o teste' : 'Tentar sem pistas'}
          </a>
          <a className={reviewing ? 'formation-primary' : 'course-text-link'} href={nextId ? guidedHref(nextId) : apiHref}>
            Próxima aula · {nextTitle}
          </a>
        </>}
      </div>
    </article>
    <aside className="lesson-rail" aria-label="Aulas deste módulo">
      {guidedGroups.filter(group => group.ids.includes(id)).map(group => <nav key={group.title} aria-label={group.title}>
        <h2>{group.title}</h2>
        {group.ids.map(key => <a key={key} href={guidedHref(key)} aria-current={key === id ? 'page' : undefined}>
          <span>{guidedIds.indexOf(key) + 1}</span>{getGuidedTitle(key)}
        </a>)}
      </nav>)}
      <a href={pathHref + '#competencias'}>Mapa de competências →</a>
    </aside>
    </div>
  );
}
