import { useEffect, useRef, useState } from 'react';
import { Archive, BookOpen, Boxes, ChevronRight, CircleHelp, Code2, Compass, FolderOpen, Headset, House, LibraryBig, Menu, PanelLeft, Search, Terminal, X } from 'lucide-react';
import ThemePicker from './ThemePicker';
import { useStorageWarning } from './useDesk';

const base = import.meta.env.BASE_URL;
const groups = [
  { label: 'Estudo', links: [
    { id: 'hoje', label: 'Hoje', path: '', icon: House },
    { id: 'formacao', label: 'Formação C#', path: '?visao=formacao', icon: Code2 },
    { id: 'projeto', label: 'Meu projeto', path: '?visao=projeto', icon: FolderOpen },
    { id: 'biblioteca', label: 'Biblioteca', path: '?visao=biblioteca', icon: LibraryBig },
  ] },
  { label: 'Prática', links: [
    { id: 'apis', label: 'APIs do zero', path: '?laboratorio=apis', icon: Terminal },
    { id: 'plantao', label: 'Plantão de APIs', path: '?laboratorio=plantao', icon: Headset },
    { id: 'lab', label: 'APIs e MCP', path: '?modulo=09', icon: Boxes },
    { id: 'autonomia', label: 'Autonomia', path: '?laboratorio=autonomia', icon: Compass },
  ] },
];
const links = groups.flatMap(group => group.links);
export default function StudyNav({ active, openSearch, compact, toggleCompact, guide, toggleGuide }: {
  active: string; openSearch: () => void; compact: boolean; toggleCompact: () => void;
  guide: boolean; toggleGuide?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const failed = useStorageWarning();
  const label = links.find(item => item.id === active)?.label ?? 'Biblioteca';
  useEffect(() => {
    document.title = label + ' · Curva Aberta';
    setOpen(false);
  }, [label]);
  function close() { setOpen(false); menu.current?.focus(); }
  function backup() {
    setOpen(false);
    const section = document.getElementById('guardar-estudo');
    const details = section?.querySelector('details');
    if (details) details.open = true;
    section?.querySelector('summary')?.focus();
  }
  const logo = <a className="station-logo" href={base} aria-label="Curva Aberta, voltar ao início">
    <img src={base + 'marca-96.png'} width="36" height="36" alt="" /><span>Curva Aberta</span>
  </a>;
  return <header className="station-header" onKeyDown={e => { if (e.key === 'Escape' && open) close(); }}>
    <div className="station-bar">
      <div className="station-title">
        <button type="button" className="station-toggle" aria-label={compact ? 'Expandir navegação' : 'Recolher navegação'} aria-expanded={!compact} aria-controls="study-navigation" onClick={toggleCompact}><PanelLeft size={18} /></button>
        <button type="button" className="station-mobile" ref={menu} aria-label={open ? 'Fechar menu' : 'Abrir menu'} aria-controls="study-navigation" aria-expanded={open} onClick={() => setOpen(v => !v)}>{open ? <X /> : <Menu />}</button>
        {logo}
        <span className="station-crumb"><BookOpen size={17}/> Sala de estudos <ChevronRight size={15}/><b>{label}</b></span>
      </div>
      <div className="station-tools">
        <button type="button" className="station-search" aria-keyshortcuts="Control+k Meta+k" title="Buscar (Ctrl+K)" onClick={() => { setOpen(false); openSearch(); }}><Search size={17} /><span>Buscar</span> <kbd aria-hidden="true">Ctrl K</kbd></button>
        <ThemePicker />
      </div>
    </div>
    <div className="station-rail" id="study-navigation" data-open={open}>
      {logo}
      <nav aria-label="Navegação principal">
        {groups.map(({ label, links }) => <div className="rail-section" key={label}>
          <span className="rail-label">{label}</span>
          {links.map(({ id, label, icon: Icon, path }) => <a key={id} href={base + path} title={label} aria-label={label} aria-current={active === id ? 'page' : undefined}>
            <Icon size={19} /><span>{label}</span>
          </a>)}
        </div>)}
      </nav>
      <div className="rail-bottom">
        <a href={base + '?visao=diagnostico'} title="Diagnóstico"><CircleHelp size={18}/><span>Diagnóstico</span></a>
        {toggleGuide && <button type="button" onClick={() => { toggleGuide(); if (open) close(); }} aria-pressed={guide} title="Furina"><span aria-hidden="true" className="rail-spark">✧</span><span>{guide ? 'Ocultar a Furina' : 'Mostrar a Furina'}</span></button>}
        <a href="#guardar-estudo" onClick={backup} title="Guardar meu estudo"><Archive size={18}/><span>Guardar meu estudo</span></a>
        <small><i className={failed ? 'failed' : ''} />{failed ? 'Exporte antes de sair' : 'Progresso local'}</small>
      </div>
    </div>
  </header>;
}
