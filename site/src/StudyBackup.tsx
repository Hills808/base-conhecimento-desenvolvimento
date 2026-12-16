import { Archive, ChevronDown } from 'lucide-react';
import OfflineStudy from './OfflineStudy';
import { useEffect, useId, useState } from 'react';
import { backupSummary, makeBackup, parseBackup, restoreBackup, type Backup } from './studyBackup';
import { readStored, storageEvent, failedStorageKeys } from './studyStorage';
function download(value: unknown, name: string) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' }));
  const anchor = document.createElement('a'); anchor.href = url; anchor.download = name; anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export default function StudyBackup() {
  const inputId = useId(); const [incoming, setIncoming] = useState<Backup | null>(null);
  const [preferIncoming, setPreferIncoming] = useState(false); const [notice, setNotice] = useState('');
  const [failed, setFailed] = useState<string[]>(failedStorageKeys);
  useEffect(() => {
    const update = (event: Event) => { const { key, persisted } = (event as CustomEvent<{ key: string; persisted: boolean }>).detail;
      if (!key.startsWith('curva-aberta-')) return;
      setFailed(previous => persisted ? previous.filter(item => item !== key) : [...new Set([...previous, key])]);
    };
    window.addEventListener(storageEvent, update); setFailed(failedStorageKeys()); return () => window.removeEventListener(storageEvent, update);
  }, []);
  useEffect(() => {
    if (!failed.length) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = true;
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [failed.length]);
  const summary = incoming ? backupSummary(incoming) : null;
  return <section id="guardar-estudo" tabIndex={-1} className="study-backup" aria-label="Guardar e recuperar meu estudo">
    {failed.length > 0 && <p className="storage-warning" role="status">O navegador não permitiu salvar parte do seu estudo. Exporte uma cópia antes de mudar de página ou fechar esta aba.</p>}
    <details><summary><Archive size={17} />Guardar meu estudo<ChevronDown size={14} /></summary>
      <p>Guarde seu plano, progresso, treinos de reforço, códigos e entradas do editor, investigações de API, relatórios, rascunhos e sessão de foco. As anotações compartilhadas e os anexos ficam de fora. O arquivo inclui seus textos. Guarde-o em um lugar privado.</p>
      <button onClick={() => download(makeBackup(), 'curva-aberta-meu-estudo.json')}>Exportar meu estudo</button>
      <label htmlFor={inputId}>Importar uma cópia JSON</label><input id={inputId} type="file" accept=".json,application/json" onChange={async event => {
        const file = event.target.files?.[0]; setIncoming(null); setPreferIncoming(false); setNotice(''); if (!file) return;
        try { if (file.size > 2_000_000) throw new Error('O arquivo supera o limite de 2 MB.'); setIncoming(parseBackup(await file.text())); }
        catch (error) { setNotice(error instanceof SyntaxError ? 'O arquivo está incompleto ou não é um JSON válido.' : error instanceof Error ? error.message : 'Não foi possível ler o arquivo.'); }
        event.target.value = '';
      }}/>
      {incoming && summary && <div className="backup-preview"><h3>Confira antes de combinar</h3><p>Cópia de {new Date(incoming.exportedAt).toLocaleDateString('pt-BR')} · {summary.deliveries} entregas, {summary.evidence} registros de prática, {summary.attempts} treinos e {summary.drafts} rascunhos.{summary.plan && ' Inclui o plano de ' + summary.plan.split('-').reverse().join('/') + '.'}</p>
        <p>Registros novos serão acrescentados. Em conflito, mantemos a versão atual por padrão. Cada investigação é preservada por inteiro. Relatórios concluídos do simulador têm prioridade sobre rascunhos. A sessão de foco importada fica pausada.</p>
        <label><input type="checkbox" checked={preferIncoming} onChange={event => setPreferIncoming(event.target.checked)}/>Em conflitos, usar os registros da cópia importada</label>
        <button onClick={() => { try { const saved = restoreBackup(incoming, preferIncoming); setIncoming(null); setNotice(saved ? 'Cópia combinada. Seus registros anteriores ficaram guardados em uma cópia de recuperação.' : 'Cópia disponível nesta visita. Parte dos registros não pôde ser gravada. Exporte antes de sair.'); } catch (error) { setNotice(error instanceof Error ? error.message : 'Não foi possível importar.'); } }}>Combinar com meu estudo</button>
        <button onClick={() => setIncoming(null)}>Cancelar importação</button></div>}
      <button onClick={() => { const value = readStored('curva-aberta-backup-recovery-v1'); if (value) download(value, 'curva-aberta-antes-da-importacao.json'); else setNotice('Ainda não há uma importação anterior para recuperar.'); }}>Baixar cópia anterior à importação</button>
      <p role="status">{notice}</p>
    </details>
    <OfflineStudy />
  </section>;
}
