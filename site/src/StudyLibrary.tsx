import { lazy, Suspense, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, ChevronDown, CircleHelp, Filter, Play, Search, X } from 'lucide-react';
import { modules, guideUrl, type Module } from './data/modules';
import useUrlFilter from './useUrlFilter';
import rawResources from './data/resources.json';
const Laboratory = lazy(() => import("./Laboratory"));
const ModuleJourney = lazy(() => import("./ModuleJourney"));
import { getResourceMeta, matchesMaterial } from "./resourceMeta";
import MaterialFilters from "./MaterialFilters";

type Resource = { module: number; title: string; url: string; section: string; type: string; host: string; access?: string; note?: string };
const resources = rawResources as Resource[];
const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
const types = ["Todos", "Curso", "Vídeo", "Leitura", "Prática", "Ferramenta"];
const areas = ["Todos", ...new Set(modules.map(item => item.area))];

function ResourceCard({ item, compact = false }: { item: Resource; compact?: boolean }) {
  const meta = getResourceMeta(item);
  const icon = item.type === "Vídeo" ? <Play size={15} fill="currentColor" /> : item.type === "Prática" ? <span className="type-glyph">✳</span> : <BookOpen size={15} />;
  return <a className={`resource-card ${compact ? "compact" : ""}`} href={item.url} target="_blank" rel="noopener noreferrer" aria-label={`${item.title} (abre em outra aba)`}>
    <span className="resource-type">{icon} {item.type}</span>
    <strong>{item.title}</strong>
    <p className="resource-context">{meta.use}</p><div className="resource-meta"><span>{meta.language}</span><span>{meta.time}</span><span>{meta.certificate}</span></div>
    {item.access && <span className={`access-note ${item.access.startsWith("Pago") ? "paid" : ""}`}>{item.access}</span>}
    <span className="resource-bottom"><span>{item.host}</span><ArrowUpRight size={17} /></span>
  </a>;
}

export default function StudyLibrary({ active, openModule }: { active: Module | null; openModule: (id: number) => void }) {
  const [area, setArea] = useUrlFilter("area", "Todos", areas);
  const [type, setType] = useUrlFilter("formato", "Todos", types);
  const [query, setQuery] = useUrlFilter("busca", "");
  const [language, setLanguage] = useUrlFilter("idioma", "all", ["all", "pt", "en", "unknown"]);
  const [time, setTime] = useUrlFilter("tempo", "all", ["all", "30", "60", "unknown"]);
  const [certificate, setCertificate] = useUrlFilter("certificado", "all", ["all", "indicated", "unknown"]);
  const [level, setLevel] = useUrlFilter("faixa", "all", ["all", "0", "1", "2", "3", "4"]);
  const materialFilters = { language, time, certificate, level };
  function filterChange(field: keyof typeof materialFilters, value: string) { ({ language: setLanguage, time: setTime, certificate: setCertificate, level: setLevel })[field](value); setExpanded(false); }
  const [expanded, setExpanded] = useState(false);
  function navigate(event: React.MouseEvent<HTMLAnchorElement>, id: number) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault(); openModule(id);
  }
  const moduleHref = (id: number) => `${import.meta.env.BASE_URL}?modulo=${String(id).padStart(2, '0')}`;
  const filteredModules = modules.filter(m => area === "Todos" || m.area === area);
  const searchResults = useMemo(() => {
    const q = normalize(query.trim());
    if (q.length < 2) return [];
    const terms = q.split(/\s+/);
    return resources.filter(r => (area === "Todos" || modules[r.module].area === area) && (type === "Todos" || r.type === type) && matchesMaterial(r, materialFilters) && terms.every(term => normalize(`${r.title} ${r.section} ${modules[r.module].title} ${r.type}`).includes(term)));
  }, [query, area, type, language, time, certificate, level]);
  const moduleResources = active ? resources.filter(r => r.module === active.id) : [];
  const available = moduleResources;
  const filtered = available.filter(r => (type === "Todos" || r.type === type) && matchesMaterial(r, materialFilters));
  const shown = expanded ? filtered : filtered.slice(0, 6);

  function clearSearchFilters() {
    setArea("Todos"); setType("Todos"); setExpanded(false);
    for (const field of ['language','time','certificate','level'] as const) filterChange(field, 'all');
  }
  const hasFilters = type !== "Todos" || area !== "Todos" || Object.values(materialFilters).some(v => v !== "all");
  return active ? <div className="detail-wrap">
        <div className="breadcrumbs"><a href={`${import.meta.env.BASE_URL}?visao=biblioteca`}><ArrowLeft size={16}/> Biblioteca</a><span>/</span><span>Módulo {String(active.id).padStart(2,"0")}</span></div>
        <div className="detail-heading" style={{ "--module-accent": active.color } as React.CSSProperties}>
          <div className="detail-lead">
            <span className="eyebrow">MÓDULO {String(active.id).padStart(2,"0")} <span className="eyebrow-line"/> {active.area.toUpperCase()}</span>
            <h1>{active.title}<span className="heading-period">.</span></h1>
            <p>{active.short}</p>
            <div className="detail-facts"><span><strong>Antes de começar</strong>{active.prerequisite}</span><span><strong>Ao terminar</strong>{active.outcome}</span></div>
          </div>
          <div className="detail-stamp" aria-hidden="true"><small>CADERNO / {String(active.id).padStart(2,"0")}</small><span>{String(active.id).padStart(2,"0")}</span><small>APRENDA · PRATIQUE · REVISE</small></div>
        </div>

        {active.id === 9 ? <Suspense fallback={<div className="curriculum-loading" role="status">Preparando as oficinas do laboratório…</div>}><Laboratory /></Suspense> : <div className="detail-layout">
          <div className="detail-primary">
            <Suspense fallback={<div className="curriculum-loading" role="status">Preparando sua trilha: níveis, exemplos e práticas…</div>}><ModuleJourney key={active.id} module={active}/></Suspense>
            <section className="material-section" aria-labelledby="materials-heading">
              <div className="section-intro materials-intro"><div><span className="eyebrow ink">02 / BIBLIOTECA DO MÓDULO</span><h2 id="materials-heading">Explore além da trilha.</h2><p>Todos os níveis reunidos para consulta. A seleção acima indica por onde começar; este catálogo amplia suas opções.</p></div><span className="material-count">{filtered.length} opções</span></div>
              <MaterialFilters value={materialFilters} onChange={filterChange}/>
              <p className="catalog-note">Estimativas são para estudar um trecho, não a duração do curso. Metadados editoriais ainda exigem confirmação na fonte.</p>
              <div className="type-filters" aria-label="Filtrar materiais por formato"><Filter size={16}/>{types.map(t => <button key={t} className={type===t?"active":""} onClick={() => {setType(t);setExpanded(false)}} aria-pressed={type===t}>{t}</button>)}</div>
              {filtered.length ? <><div className="resources-grid">{shown.map(r=><ResourceCard key={r.url} item={r}/>)}</div>{filtered.length>6 && <button className="show-more" onClick={() => setExpanded(v=>!v)}>{expanded ? "Mostrar menos" : `Ver mais ${filtered.length-6} materiais`} <ChevronDown className={expanded?"up":""} size={17}/></button>}</> : <div className="empty-state">Não há materiais deste formato neste módulo. Escolha outro formato ou <button onClick={clearSearchFilters}>mostre todos</button>.</div>}
              <p className="catalog-note">Cursos, ferramentas e exames têm condições diferentes. Os itens pagos estão sinalizados quando identificados; consulte a fonte antes de se inscrever. Acesso à documentação não inclui créditos de API ou cloud.</p>
              <a className="all-guide" href={guideUrl(active.guide)} target="_blank" rel="noopener noreferrer">Ler guia completo deste módulo <ArrowUpRight size={18}/></a>
            </section>
          </div>
          <aside className="detail-aside">
            <div className="aside-note"><span className="note-symbol">✳</span><span className="eyebrow">DICA DE ESTUDO</span><h3>Menos abas.<br/>Mais entregas.</h3><p>Escolha um recurso principal por etapa. Use os outros quando uma dúvida aparecer. Termine com algo que você consiga mostrar ou explicar.</p><div className="aside-rule"/><strong>Um bom ciclo</strong><span className="method-flow">Estude <ArrowRight size={14}/> pratique <ArrowRight size={14}/> explique</span></div>
            <div className="source-note"><CircleHelp size={19}/><p>O progresso fica apenas neste navegador. Acesso e certificados podem mudar; confira sempre a página de cada fonte.</p></div>
          </aside>
        </div>}
      </div> : <div className="academy-library">
        <header className="academy-page-heading">
          <h1>Biblioteca de estudo</h1>
          <p>Encontre cursos, guias e exercícios por assunto.</p>
        </header>
        <section id="modulos" className="academy-library-content" aria-label="Materiais de estudo">
          <div className="searchbar"><Search size={21}/><input type="search" value={query} onChange={e=>{setQuery(e.target.value);setExpanded(false)}} placeholder="Busque um tema, curso ou ferramenta..." aria-label="Buscar materiais"/>{query && <button onClick={()=>setQuery("")} aria-label="Limpar busca"><X size={17}/></button>}</div>
          {query.trim().length >= 2 && <>
            <MaterialFilters value={materialFilters} onChange={filterChange}/>
            {hasFilters && <div className="search-filter-summary">
              <span>Área · {area} · Formato · {type}</span>
              <button type="button" onClick={clearSearchFilters}>Limpar todos os filtros</button>
            </div>}
          </>}
          {query.trim().length >= 2 ? <div className="search-results"><div className="results-heading"><strong>{searchResults.length ? `Resultados para “${query}”` : "Nenhum resultado"}</strong><span>{searchResults.length} materiais encontrados</span></div>{searchResults.length ? <><div className="resources-grid">{searchResults.slice(0,expanded?undefined:24).map(r=><div key={`${r.module}-${r.url}`} className="result-item"><span className="result-module">M{String(r.module).padStart(2,"0")} · {modules[r.module].title}</span><ResourceCard item={r} compact/></div>)}</div>{searchResults.length>24 && <button className="show-more" onClick={()=>setExpanded(v=>!v)}>{expanded?"Mostrar menos":`Ver mais ${searchResults.length-24} materiais`} <ChevronDown className={expanded?"up":""} size={17}/></button>}</> : <p>Tente outro termo, como “MCP”, “SQL” ou “inglês”.</p>}</div> : <>
            <div className="area-filters" aria-label="Filtrar áreas">{areas.map(a=><button key={a} onClick={()=>setArea(a)} className={area===a?"active":""} aria-pressed={area===a}>{a}</button>)}</div>
            <ul className="library-topics" role="list">
              {filteredModules.map(module => (
                <li key={module.id}>
                  <a className="library-topic" href={moduleHref(module.id)} onClick={event => navigate(event, module.id)}>
                    <span className="library-topic-area">{module.area}</span>
                    <span className="library-topic-main"><strong>{module.title}</strong><span>{module.outcome}</span></span>
                    <span className="library-topic-count">{module.id === 9 ? '14 etapas guiadas' : resources.filter(item => item.module === module.id).length + ' materiais'}</span>
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </>}
        </section>
        <details className="library-additional">
          <summary>Outras práticas guiadas</summary>
          <p><a href={import.meta.env.BASE_URL + '?laboratorio=plantao'}>Plantão de APIs</a></p>
          <p><a href={import.meta.env.BASE_URL + '?laboratorio=apis'}>APIs do zero</a></p>
          <p><a href={import.meta.env.BASE_URL + '?laboratorio=autonomia'}>Laboratório de autonomia</a></p>
          <p><a href={moduleHref(9)} onClick={event => navigate(event, 9)}>Laboratório de APIs, MCP e agentes</a></p>
        </details>
      </div>;
}
