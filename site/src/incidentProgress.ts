import { incidentStarter, hypotheses } from './incidentData';
import { isRecord, readStored, writeStored } from './studyStorage';

export const incidentKey = 'curva-aberta-investigacao-1042-v1';
export type Investigation = {
  code: string; reproduced: boolean; hypothesis: number | null; passed: boolean;
  explanation: string; submitted: boolean;
};
export function freshIncident(): Investigation {
  return {code: incidentStarter, reproduced:false, hypothesis:null, passed:false, explanation:'', submitted:false};
}
export function parseIncident(v: unknown): Investigation | undefined {
  if (!isRecord(v) || typeof v.code !== 'string' || v.code.length > 8000 ||
      typeof v.explanation !== 'string' || v.explanation.length > 1200 ||
      typeof v.reproduced !== 'boolean' || typeof v.passed !== 'boolean' || typeof v.submitted !== 'boolean' ||
      (v.hypothesis !== null && (!Number.isInteger(v.hypothesis) || !hypotheses[v.hypothesis])) ||
      (!v.reproduced && v.hypothesis !== null) || (v.hypothesis !== 1 && v.code !== incidentStarter) ||
      (v.passed && (v.hypothesis !== 1 || !v.code.trim() || v.code === incidentStarter)) ||
      (v.submitted && (!v.passed || !v.explanation.trim()))) return;
  return {code:v.code,reproduced:v.reproduced,hypothesis:v.hypothesis,passed:v.passed,
    explanation:v.explanation,submitted:v.submitted};
}
export const readIncident = () => parseIncident(readStored(incidentKey));
export const saveIncident = (value: Investigation) => writeStored(incidentKey,value);
