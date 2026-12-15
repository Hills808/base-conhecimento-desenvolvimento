import { useEffect, useState } from 'react';
import { deskEvent, readDesk } from './deskProgress';
import { failedStorageKeys } from './studyStorage';

export default function useDesk() {
  const [desk, setDesk] = useState(readDesk);
  useEffect(() => {
    const refresh = () => setDesk(readDesk());
    const events = ['storage', 'curva-aberta-backup-restored', deskEvent, 'pageshow'];
    events.forEach(name => window.addEventListener(name, refresh));
    refresh();
    return () => events.forEach(name => window.removeEventListener(name, refresh));
  }, []);
  return desk;
}

export function useStorageWarning() {
  const [failed, setFailed] = useState(() => failedStorageKeys().length > 0);
  useEffect(() => {
    const refresh = () => setFailed(failedStorageKeys().length > 0);
    window.addEventListener('curva-aberta-storage-change', refresh);
    refresh();
    return () => window.removeEventListener('curva-aberta-storage-change', refresh);
  }, []);
  return failed;
}
