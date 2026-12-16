import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Archive, Boxes, BriefcaseBusiness, CodeXml, Dumbbell, ChevronDown, CircleHelp, Compass, Headset, LibraryBig, Menu, Search, Sparkles, Terminal, X } from 'lucide-react';
import ThemePicker from './ThemePicker';

const base = import.meta.env.BASE_URL;
const main = [
  { id: 'hoje', label: 'Início', path: '' },
  { id: 'plano', label: 'Plano de hoje', path: '?visao=plano' },
  { id: 'formacao', label: 'Minha trilha', path: '?visao=formacao' },
  { id: 'projeto', label: 'Meu projeto', path: '?visao=projeto' },
];
const more = [
  { id: 'editor', label: 'Editor de C#', path: '?visao=editor', icon: CodeXml },
  { id: 'reforco', label: 'Treino de reforço', path: '?visao=reforco', icon: Dumbbell },
  { id: 'simulador', label: 'Simulador de trabalho', path: '?visao=simulador', icon: BriefcaseBusiness },
  { id: 'biblioteca', label: 'Biblioteca', path: '?visao=biblioteca', icon: LibraryBig },
  { id: 'apis', label: 'APIs do zero', path: '?laboratorio=apis', icon: Terminal },
  { id: 'plantao', label: 'Plantão de APIs', path: '?laboratorio=plantao', icon: Headset },
  { id: 'lab', label: 'APIs e MCP', path: '?modulo=09', icon: Boxes },
  { id: 'autonomia', label: 'Autonomia', path: '?laboratorio=autonomia', icon: Compass },
  { id: 'diagnostico', label: 'Diagnóstico', path: '?visao=diagnostico', icon: CircleHelp },
];

export default function StudyNav({ active, openSearch, guide, toggleGuide }: {
  active: string; openSearch: () => void; guide: boolean; toggleGuide: () => void;
}) {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);
  const label = [...main, ...more].find(item => item.id === active)?.label ?? 'Biblioteca';
  useEffect(() => {
    document.title = label + ' · Curva Aberta';
    setOpen(false);
  }, [label]);
  useEffect(() => {
    if (!open) return;
    function dismiss(e: PointerEvent) {
      if (!nav.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [open]);

  function close() { setOpen(false); menu.current?.focus(); }
  function backup(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    setOpen(false);
    const details = document.querySelector<HTMLDetailsElement>('#guardar-estudo details');
    if (details) details.open = true;
    details?.scrollIntoView({ block: 'start' });
    details?.querySelector('summary')?.focus({ preventScroll: true });
  }

  const primary = main.map(({ id, label, path }) =>
    <a key={id} href={base + path} aria-current={active === id ? 'page' : undefined}>{label}</a>);
  return <header className="station-header">
    <div className="station-bar">
      <a className="station-logo" href={base} aria-label="Curva Aberta, voltar ao início">
        <img src={base + 'marca-96.png'} width="36" height="36" alt="" />Curva Aberta
      </a>
      <nav ref={nav} aria-label="Navegação principal"
        onKeyDown={e => { if (e.key === 'Escape' && open) close(); }}
        onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
        <div className="station-primary">{primary}</div>
        <button type="button" className="station-explore" ref={menu} aria-controls="study-navigation"
          aria-expanded={open} data-current={more.some(link => active === link.id)} onClick={() => setOpen(v => !v)}>
          <span>Explorar <ChevronDown size={16}/></span>
          {open ? <X aria-label="Fechar menu"/> : <Menu aria-label="Abrir menu"/>}
        </button>
        <div className="station-menu" id="study-navigation" hidden={!open}>
          <div className="station-mobile">{primary}</div>
          {more.map(({ id, label, icon: Icon, path }) =>
            <a key={id} href={base + path} aria-current={active === id ? 'page' : undefined}><Icon size={18}/>{label}</a>
          )}
          <div className="station-preferences">
            <a href="#guardar-estudo" onClick={backup}><Archive size={18}/> Guardar meu estudo</a>
            <button type="button" onClick={() => { toggleGuide(); close(); }} aria-pressed={guide}>
              <Sparkles size={18}/>{guide ? 'Ocultar a Furina' : 'Mostrar a Furina'}
            </button>
          </div>
        </div>
      </nav>
      <div className="station-tools">
        <button type="button" aria-keyshortcuts="Control+k Meta+k" aria-label="Buscar" title="Buscar (Ctrl+K)" onClick={openSearch}><Search size={21} /></button>
        <ThemePicker />
      </div>
    </div>
  </header>;
}
