import { cases, team, type Case } from './data/deskCases';

const base = import.meta.env.BASE_URL;
export const caseHref = (c: Case) => base + '?laboratorio=plantao&caso=' + c.id;
export const apiHref = base + '?laboratorio=apis';
export const caseNumber = (c: Case) => String(cases.indexOf(c) + 1).padStart(2, '0');
export function Portrait({ id }: { id: keyof typeof team }) {
  return <img className={'desk-avatar ' + id} width="40" height="40" src={base + 'equipe/' + id + '.svg'} alt="" />;
}
