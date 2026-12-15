"use client";

import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Command, ExternalLink, X } from "lucide-react";
import { modules } from "./data/modules";
const AutonomyLab = lazy(() => import("./AutonomyLab"));
const ApiCourse = lazy(() => import("./ApiCourse"));
import "./autonomy.css";
import "./formation.css";
const StudyLibrary = lazy(() => import("./StudyLibrary"));
import { guidedIds, getGuidedTitle } from "./data/guidedCourse";
import { cases } from "./data/deskCases";
import useUrlFilter from "./useUrlFilter";
import RouteBoundary from "./RouteBoundary";
import StudyBackup from "./StudyBackup.tsx";
const Formation = lazy(() => import("./Formation"));
const AnimatedMascot = lazy(() => import("./AnimatedMascot"));
import StudyNav from "./StudyNav";
const Investigation = lazy(() => import("./Investigation"));

import curriculum from "./data/laboratory.json";

const brandMark = import.meta.env.BASE_URL + 'marca-96.png';

const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");

export default function Home() {
  const [route, setRoute] = useState(location.search);
  const query = useMemo(() => new URLSearchParams(route), [route]);
  const [laboratoryView] = useUrlFilter("laboratorio", "", ["", "autonomia", "apis", "plantao"]);
  const isCase = laboratoryView === "plantao";
  const [compactNav, setCompactNav] = useState(() => {
    try { return localStorage.getItem('curva-aberta-menu-compacto') === '1'; }
    catch { return false; }
  });
  function toggleNav() {
    try { localStorage.setItem('curva-aberta-menu-compacto', compactNav ? '0' : '1'); }
    catch { /* The menu still works without persistence. */ }
    setCompactNav(!compactNav);
  }
  const [smallScreen, setSmallScreen] = useState(() => window.matchMedia('(max-width: 48rem)').matches);
  useEffect(() => {
    const screen = window.matchMedia('(max-width: 48rem)');
    const update = () => setSmallScreen(screen.matches);
    screen.addEventListener('change', update);
    update();
    return () => screen.removeEventListener('change', update);
  }, []);
  const isAutonomy = laboratoryView === "autonomia";
  const isApiCourse = laboratoryView === "apis";
  const [rawView] = useUrlFilter("visao", "hoje", ["hoje", "formacao", "projeto", "biblioteca", "diagnostico"]);
  const legacyFilter = ['busca','area','formato','idioma','tempo','certificado','faixa'].some(key=>query.has(key));
  const view = rawView === 'hoje' && !query.has('visao') && legacyFilter ? 'biblioteca' : rawView;
  const moduleId = query.get("modulo");
  const numericId = moduleId === null ? -1 : Number(moduleId);
  const selected = Number.isInteger(numericId) && numericId >= 0 && numericId < modules.length ? numericId : null;
  const [commandOpen, setCommandOpen] = useState(false);
  const [showStudyGuide, setShowStudyGuide] = useState(false);
  const [commandQuery, setCommandQuery] = useState("");
  const commandPanel = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!commandOpen || !commandPanel.current) return;
    const previous = document.activeElement as HTMLElement | null;
    const overlay = commandPanel.current.parentElement;
    const siblings = Array.from(overlay?.parentElement?.children ?? []).filter((node): node is HTMLElement => node instanceof HTMLElement && node !== overlay);
    const previousInert = siblings.map(node => node.inert);
    siblings.forEach(node => { node.inert = true; });
    commandPanel.current.querySelector<HTMLInputElement>("input")?.focus();
    return () => {
      siblings.forEach((node, index) => { node.inert = previousInert[index]; });
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [commandOpen]);

  function containCommandFocus(event: React.KeyboardEvent<HTMLElement>) {
    if (event.key !== "Tab") return;
    const elements = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('input, button, a[href]')).filter(element => !element.hasAttribute("disabled"));
    const first = elements[0], last = elements[elements.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  }

  useEffect(() => {
    const sync = () => setRoute(location.search);
    window.addEventListener("popstate", sync);
    try {
      const previous = localStorage.getItem("atlas-study-progress");
      if (previous && !localStorage.getItem("curva-aberta-progress")) {
        localStorage.setItem("curva-aberta-progress", previous);
        localStorage.removeItem("atlas-study-progress");
      }
    } catch { /* local preference only */ }
    return () => window.removeEventListener("popstate", sync);
  }, []);

  useEffect(() => { document.getElementById("conteudo")?.focus({ preventScroll: true }); }, [route]);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setCommandOpen(v => !v); }
      if (event.key === "Escape") setCommandOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function goTo(search: string) {
    setCommandOpen(false); setCommandQuery("");
    window.history.pushState({}, "", import.meta.env.BASE_URL + search);
    window.dispatchEvent(new PopStateEvent("popstate"));
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  const openModule = (id: number | null) => goTo(id === null ? "" : "?modulo=" + String(id).padStart(2, "0"));
  const openLaboratory = (lab: "autonomia" | "apis" | "plantao") => goTo("?laboratorio=" + lab);
  const openLabStep = (index: number) => goTo("?modulo=09&etapa=" + (index + 1));

  const active = selected === null ? null : modules[selected];
  const quickItems = useMemo(() => [
    { id:"home", title:"Hoje: minha próxima prática", detail:"Página inicial", action: () => openModule(null) },
    { id:"zero", title:"Começar do zero", detail:"Primeira mensagem no painel · C#", action: () => goTo("?visao=formacao&inicio=1") },
    { id:"plantao", title:"Plantão de APIs", detail:"Investigar chamados, reunir evidências e exportar a spike", action: () => openLaboratory("plantao") },
    { id:"formacao", title:"Formação em C#", detail:"Trilha e práticas de programação", action: () => goTo("?visao=formacao") },
    { id:"projeto", title:"Meu projeto", detail:"Mesa de atendimento, explicações e investigações", action: () => goTo("?visao=projeto") },
    { id:"autonomy", title:"Laboratório de autonomia", detail:"Construir, explicar e refazer sem pular etapas", action: () => openLaboratory("autonomia") },
    { id:"lab", title:"Abrir Laboratório MCP com C#", detail:"14 etapas guiadas", action: () => openModule(9) },
    { id:"api-course", title:"APIs na prática", detail:"Consultar filtros no Bruno, criar uma API em C# e documentar com OpenAPI e spike", action: () => openLaboratory("apis") },
    { id:"biblioteca", title:"Biblioteca", detail:"Procurar cursos, guias e exercícios", action: () => goTo("?visao=biblioteca") },
    ...cases.map(item => ({id:"case-" + item.id, title:item.title, detail:"Plantão de APIs · " + item.topic, action: () => goTo("?laboratorio=plantao&caso=" + item.id)})),
    ...guidedIds.map((id,i) => ({id:"guided-" + id, title:getGuidedTitle(id), detail:"Formação C# · Aula " + (i+1), action: () => goTo("?visao=formacao&inicio=" + (i+1))})),
    ...modules.map(module => ({ id:`module-${module.id}`, title:`Módulo ${String(module.id).padStart(2,"0")} · ${module.title}`, detail:module.outcome, action: () => openModule(module.id) })),
    ...curriculum.steps.map((step, index) => ({ id:`lab-${step.id}`, title:`Etapa ${String(index + 1).padStart(2,"0")} · ${step.title}`, detail:`Laboratório · ${step.hours}`, action: () => openLabStep(index) }))
  ], []);
  const quickResults = useMemo(() => {
    const q = normalize(commandQuery.trim());
    return (q.length < 2 ? quickItems.slice(0, 8) : quickItems.filter(item => normalize(`${item.title} ${item.detail}`).includes(q))).slice(0, 8);
  }, [commandQuery, quickItems]);

  const isLearningPage = selected === null && !laboratoryView;
  const optionalGuide = smallScreen || isLearningPage || isCase || isApiCourse;
  const currentDestination = laboratoryView || (selected === 9 ? 'lab' : selected !== null ? 'biblioteca' : view === 'diagnostico' ? 'formacao' : view);
  return <div className="site-shell academy-shell station" data-compact={compactNav}>
    <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
    <StudyNav active={currentDestination} openSearch={() => setCommandOpen(true)} compact={compactNav}
      toggleCompact={toggleNav} guide={showStudyGuide}
      toggleGuide={optionalGuide ? () => setShowStudyGuide(value => !value) : undefined} />

    <main id="conteudo" tabIndex={-1}><RouteBoundary key={laboratoryView || (selected ?? view)}>
      {isCase ? <Suspense fallback={<p role="status">Preparando os chamados…</p>}><Investigation /></Suspense> : isApiCourse ? <Suspense fallback={<p role="status">Abrindo a oficina de APIs…</p>}><ApiCourse /></Suspense> : isAutonomy ? <div className="home-wrap"><Suspense fallback={<p role="status">Preparando seu laboratório de autonomia…</p>}><AutonomyLab /></Suspense></div> : active || view === "biblioteca"
        ? <Suspense fallback={<p role="status">Abrindo materiais…</p>}><StudyLibrary key={active?.id ?? "catalog"} active={active} openModule={openModule}/></Suspense>
        : <Suspense fallback={<p role="status">Preparando sua formação…</p>}><Formation key={route} view={view}/></Suspense>}
    </RouteBoundary></main>
    <StudyBackup />
    {(!optionalGuide || showStudyGuide) && <Suspense fallback={null}><AnimatedMascot module={active}/></Suspense> }
    {commandOpen && <div className="command-overlay" role="presentation" onMouseDown={() => setCommandOpen(false)}>
      <section ref={commandPanel} className="command-palette" role="dialog" aria-modal="true" aria-label="Ir para uma parte do site" onKeyDown={containCommandFocus} onMouseDown={event => event.stopPropagation()}>
        <div className="command-search"><Command size={19}/><input value={commandQuery} onChange={event => setCommandQuery(event.target.value)} placeholder="Busque aulas, casos e módulos…" autoComplete="off" name="atalho" aria-label="Buscar aula, caso ou módulo"/><button onClick={() => setCommandOpen(false)} aria-label="Fechar atalho"><X size={17}/><kbd>Esc</kbd></button></div>
        <p>{commandQuery.trim().length < 2 ? "ATALHOS PRINCIPAIS" : "RESULTADOS"}</p>
        <div className="command-results">{quickResults.length ? quickResults.map((item, index) => <button key={item.id} onClick={item.action}><span>{String(index + 1).padStart(2,"0")}</span><div><strong>{item.title}</strong><small>{item.detail}</small></div><ArrowUpRight size={16}/></button>) : <div className="command-empty">Nenhum atalho encontrado. Tente “API”, “MCP” ou “C#”.</div>}</div>
        <footer><span>Digite para filtrar</span><span><kbd>Esc</kbd> fechar</span></footer>
      </section>
    </div>}
    <footer className="academy-footer">
      <div className="academy-footer-inner">
        <div>
          <div className="academy-footer-brand"><img className="academy-mark" src={brandMark} width={28} height={28} alt="" /><strong>Curva Aberta</strong></div>
          <p>Base de Henrique Alexandre. <a href="https://github.com/Hills808/base-conhecimento-desenvolvimento/blob/main/LICENSE" target="_blank" rel="noopener noreferrer">CC BY 4.0</a></p></div>
        <div className="academy-footer-links">
          <a href="#guardar-estudo">Guardar meu estudo</a>
          {optionalGuide && <button type="button" aria-pressed={showStudyGuide} onClick={() => setShowStudyGuide(value => !value)}>{showStudyGuide ? 'Ocultar a Furina' : 'Mostrar a Furina'}</button>}
          <a href="https://github.com/Hills808/base-conhecimento-desenvolvimento" target="_blank" rel="noopener noreferrer">Curadoria no GitHub <ExternalLink size={14} aria-hidden="true" /></a>
        </div>
      </div>
    </footer>
  </div>;
}
