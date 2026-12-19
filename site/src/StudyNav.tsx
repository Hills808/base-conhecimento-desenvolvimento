import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { Archive, Boxes, BriefcaseBusiness, CodeXml, Dumbbell, ChevronDown, CircleHelp, Compass, Headset, LibraryBig, Menu, Search, Sparkles, Terminal, X } from 'lucide-react';
import ThemePicker from './ThemePicker';

const base = import.meta.env.BASE_URL;
export const main = [
  { id: 'hoje', label: 'Início', path: '' },
  { id: 'plano', label: 'Plano de hoje', path: '?visao=plano' },
  { id: 'formacao', label: 'Minha trilha', path: '?visao=formacao' },
  { id: 'projeto', label: 'Meu projeto', path: '?visao=projeto' },
] as const;
export const more = [
  { id: 'editor', label: 'Editor de C#', path: '?visao=editor', icon: CodeXml },
  { id: 'reforco', label: 'Treino de reforço', path: '?visao=reforco', icon: Dumbbell },
  { id: 'simulador', label: 'Simulador de trabalho', path: '?visao=simulador', icon: BriefcaseBusiness },
  { id: 'biblioteca', label: 'Biblioteca', path: '?visao=biblioteca', icon: LibraryBig },
  { id: 'apis', label: 'APIs do zero', path: '?laboratorio=apis', icon: Terminal },
  { id: 'plantao', label: 'Plantão de APIs', path: '?laboratorio=plantao', icon: Headset },
  { id: 'lab', label: 'APIs e MCP', path: '?modulo=09', icon: Boxes },
  { id: 'autonomia', label: 'Autonomia', path: '?laboratorio=autonomia', icon: Compass },
  { id: 'diagnostico', label: 'Diagnóstico', path: '?visao=diagnostico', icon: CircleHelp },
] as const;

export default function StudyNav({ active, openSearch, guide, toggleGuide }: {
  active: string; openSearch: () => void; guide: boolean; toggleGuide: () => void;
}) {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);
  const menuFocus = useRef<'first' | 'last' | null>(null);
  function menuItems() {
    const items = nav.current?.querySelectorAll<HTMLElement>('.station-menu a, .station-menu button');
    return Array.from(items ?? []).filter(item => item.getClientRects().length);
  }
  useLayoutEffect(() => {
    if (!open || !menuFocus.current) return;
    menuItems().at(menuFocus.current === 'last' ? -1 : 0)?.focus();
    menuFocus.current = null;
  }, [open]);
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
        <img src={base + 'favicon.svg'} width="36" height="36" alt="" />Curva Aberta
      </a>
      <nav ref={nav} aria-label="Navegação principal"
        onKeyDown={e => {
          if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); close(); }
          if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
          if (e.target === menu.current) {
            e.preventDefault();
            const last = e.key === 'ArrowUp';
            if (open) menuItems().at(last ? -1 : 0)?.focus();
            else {
              menuFocus.current = last ? 'last' : 'first';
              setOpen(true);
            }
          } else if (open && (e.target as HTMLElement).closest('.station-menu')) {
            const items = menuItems();
            const index = items.indexOf(e.target as HTMLElement);
            e.preventDefault();
            items[(index + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
          }
        }}
        onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
        <div className="station-primary">{primary}</div>
        <button type="button" className="station-explore" ref={menu} aria-controls="study-navigation"
          aria-label={open ? 'Fechar menu Explorar' : 'Explorar'} aria-expanded={open} data-current={more.some(link => active === link.id)} onClick={() => setOpen(v => !v)}>
          <span>Explorar <ChevronDown size={16}/></span>
          {open ? <X aria-hidden="true"/> : <Menu aria-hidden="true"/>}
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
        <button type="button" className="station-search" aria-keyshortcuts="Control+k Meta+k" aria-label="Buscar" title="Buscar (Ctrl+K)" onClick={() => { setOpen(false); openSearch(); }}><Search size={19} aria-hidden="true"/><span>Buscar</span><kbd aria-hidden="true">Ctrl K</kbd></button>
        <ThemePicker />
      </div>
    </div>
  </header>;
}
