import { combineProofs } from './lessonReview';
import { deskKey, mergeDesk, parseDesk, readDesk } from './deskProgress';
import { formationKey, parseFormation, readFormation } from './formationProgress';
import { autonomyKey, parseAutonomy, readAutonomy, verifiedEvidence } from './autonomyProgress';
import { moduleProgressKey, parseModuleProgress, readModuleProgress } from './moduleProgress';
import { labKey, parseLabProgress, readLabProgress } from './labProgress';
import { practiceKey, parsePractice, readPractice } from './learningPractice';
import { draftKey, parseDrafts, readDrafts } from './practiceDrafts';
import { focusKey, parseFocus, readFocus } from './focusSession';
import { adaptiveKey, parseAdaptive, readAdaptive } from './adaptiveStudy';
import { mergeProfessional, parseProfessional, professionalKey, readProfessional } from './professionalLab';
import { parseStudio, readStudio, studioKey } from './studioProgress';
import { practiceStorageKey, parsePractices, readPractices, mergePractices } from './editorPractice';
import { parsePlan, planKey, readPlan } from './planStorage';
import { stockKey, parseStock, readStock, mergeStock } from './stockProgress';
import { billingKey } from './personalCases';
import { incidentKey, readIncident, parseIncident } from './incidentProgress';
import { isRecord, validDate, writeStored } from './studyStorage';

export type Backup = { format: 'curva-aberta'; version: 1; exportedAt: string; data: Record<string, unknown> };
const parsers: Record<string, (value: unknown) => unknown> = {
  [incidentKey]: parseIncident,
  [practiceStorageKey]: parsePractices,
  [stockKey]: parseStock,
  [billingKey]: value => parseStock(value,billingKey),
  [adaptiveKey]: parseAdaptive, [professionalKey]: value => parseProfessional(value, true),
  [studioKey]: parseStudio, [planKey]: parsePlan,
  [deskKey]: value => parseDesk(value, true), [formationKey]: parseFormation, [autonomyKey]: parseAutonomy,
  [moduleProgressKey]: parseModuleProgress, [labKey]: parseLabProgress,
  [practiceKey]: parsePractice, [draftKey]: parseDrafts, [focusKey]: parseFocus
};
export function makeBackup(): Backup {
  const stock = readStock(), billing = readStock(billingKey);
  const incident = readIncident();
  return { format: 'curva-aberta', version: 1, exportedAt: new Date().toISOString(), data: {
    [practiceStorageKey]: readPractices(),
    ...(Object.keys(stock).length ? { [stockKey]: stock } : {}),
    ...(incident ? { [incidentKey]: incident } : {}),
    ...(Object.keys(billing).length ? { [billingKey]: billing } : {}),
    [adaptiveKey]: readAdaptive(), [professionalKey]: readProfessional(), [studioKey]: readStudio(), [planKey]: readPlan(),
    [deskKey]: readDesk(), [formationKey]: readFormation(), [autonomyKey]: readAutonomy(), [moduleProgressKey]: readModuleProgress(), [labKey]: readLabProgress(),
    [practiceKey]: readPractice(), [draftKey]: readDrafts(), [focusKey]: readFocus()
  } };
}

// Local readers tolerate old or damaged data. During import, ensure that none of
// the selected plan, exercise proofs or saved programs would be silently lost.
function sameFields(raw: unknown, parsed: unknown): boolean {
  if (raw === parsed) return true;
  if (Array.isArray(raw)) return Array.isArray(parsed) && raw.length === parsed.length &&
    raw.every((item, i) => sameFields(item, parsed[i]));
  if (!isRecord(raw) || !isRecord(parsed)) return false;
  return Object.keys(raw).length === Object.keys(parsed).filter(key => parsed[key] !== undefined).length &&
    Object.keys(raw).every(key => Object.hasOwn(parsed, key) && sameFields(raw[key], parsed[key]));
}

export function parseBackup(text: string): Backup {
  if (text.length > 2_000_000) throw new Error('O arquivo supera o limite de 2 MB.');
  const value: unknown = JSON.parse(text);
  if (!isRecord(value) || value.format !== 'curva-aberta' || value.version !== 1 || !validDate(value.exportedAt) || !isRecord(value.data)) throw new Error('Este arquivo não é um backup compatível da Curva Aberta.');
  const entries = Object.entries(value.data);
  if (!entries.length || entries.some(([key, item]) => !Object.hasOwn(parsers, key) || (key === focusKey ? item !== null && !parseFocus(item) : !isRecord(item)))) throw new Error('O backup contém uma seção desconhecida ou inválida.');
  const data = Object.fromEntries(entries.map(([key, item]) => [key, parsers[key](item)]));
  // Reject malformed values instead of silently discarding evidence from an import.
  for (const [key, raw] of entries) {
    if (raw === null) continue;
    const cleaned = data[key] as Record<string, unknown>;
    if (key === incidentKey || key === studioKey || key === adaptiveKey || key === planKey || key === practiceStorageKey || key === stockKey || key === billingKey) {
      if (!sameFields(raw, cleaned)) throw new Error('Há dados inválidos no plano, no editor ou no reforço. Nenhum dado foi alterado.');
    } else if (key === practiceKey || key === draftKey) {
      if (Object.keys(raw as object).length !== Object.keys(cleaned).length) throw new Error('Há registros inválidos no backup. Nenhum dado foi alterado.');
    } else if (key !== focusKey) {
      for (const [field, values] of Object.entries(raw as object)) {
        if (Array.isArray(values) && values.length !== (cleaned[field] as unknown[] | undefined)?.length) throw new Error('Há IDs inválidos ou repetidos no backup.');
        if (isRecord(values) && Object.keys(values).some(id => !Object.hasOwn(cleaned[field] as object || {}, id))) throw new Error('Há valores inválidos no backup.');
      }
    }
  }
  return { format: 'curva-aberta', version: 1, exportedAt: value.exportedAt, data };
}
export function mergeSection(key: string, current: unknown, incoming: unknown, preferIncoming: boolean): unknown {
  if (key === deskKey) return mergeDesk(current, incoming, preferIncoming);
  if (key === professionalKey) return mergeProfessional(current, incoming, preferIncoming);
  if (key === focusKey) {
    const value = parseFocus(preferIncoming ? incoming ?? current : current ?? incoming);
    return value ? { ...value, remaining: value.endsAt === null ? value.remaining : Math.max(0, Math.ceil((value.endsAt - Date.now()) / 1000)), endsAt: null } : null;
  }
  const firstValue = preferIncoming ? current : incoming; const secondValue = preferIncoming ? incoming : current;
  if (key === incidentKey) return parseIncident(secondValue) ?? parseIncident(firstValue);
  if (key === practiceStorageKey) return mergePractices(firstValue, secondValue);
  if (key === stockKey || key === billingKey) return mergeStock(firstValue, secondValue,key);
  if (key === planKey) {
    const preferred = parsePlan(secondValue);
    return preferred.day ? preferred : parsePlan(firstValue);
  }
  if (key === studioKey) {
    const previous = parseStudio(firstValue);
    const preferred = parseStudio(secondValue);
    const lessons = { ...previous.lessons, ...preferred.lessons };
    for (const [id, old] of Object.entries(previous.lessons)) {
      const selected = preferred.lessons[id];
      if (!selected) continue;
      const approved = !selected.approved ? old.approved : !old.approved ? selected.approved
        : Date.parse(old.approved.completedAt) > Date.parse(selected.approved.completedAt) ? old.approved : selected.approved;
      // A free-only session has no challenge edit to compete with an imported draft.
      const challenge = selected.challengeUntouched && !old.challengeUntouched ? old : selected;
      lessons[id] = { ...challenge,
        ...(selected.freeDraft ?? old.freeDraft ? { freeDraft: selected.freeDraft ?? old.freeDraft } : {}),
        ...(selected.completedAt ?? old.completedAt ? { completedAt: selected.completedAt ?? old.completedAt } : {}),
        ...(approved ? { approved } : {}) };
      const difficulty = [selected.difficulty, old.difficulty].filter(d => d !== undefined)
        .sort((a,b) => Date.parse(b.at) - Date.parse(a.at))[0];
      if (difficulty && (!approved || Date.parse(difficulty.at) > Date.parse(approved.completedAt))) lessons[id].difficulty = difficulty;
      else delete lessons[id].difficulty;
    }
    return { ...previous, ...preferred, lessons };
  }
  if (key === adaptiveKey) {
    const previous = parseAdaptive(firstValue);
    const preferred = parseAdaptive(secondValue);
    const entries = { ...previous, ...preferred };
    for (const [id, { solvedAt, proof }] of Object.entries(previous)) {
      const selected = preferred[id];
      if (selected && proof && solvedAt && (!selected.solvedAt || Date.parse(solvedAt) > Date.parse(selected.solvedAt))) {
        entries[id] = { ...selected, solvedAt, proof };
      }
    }
    return entries;
  }
  const first = isRecord(firstValue) ? firstValue : {}; const second = isRecord(secondValue) ? secondValue : {};
  const merged: Record<string, unknown> = { ...first, ...second };
  if (key === formationKey) {
    merged.attempts = { ...first.attempts, ...second.attempts };
    merged.diagnostic = { ...first.diagnostic, ...second.diagnostic };
    const lessons = { ...first.lessons, ...second.lessons };
    for (const id of Object.keys(lessons)) {
      const a = first.lessons?.[id], b = second.lessons?.[id];
      if (!a || !b) continue;
      // A backup made before the review feature must not discard newer evidence.
      const review = b.review ?? a.review;
      const reasoning = a.reasoning && b.reasoning && Date.parse(a.reasoning.at) > Date.parse(b.reasoning.at)
        ? a.reasoning : b.reasoning ?? a.reasoning;
      const draft = b.build ?? a.build;
      const build = draft ? { ...draft, passedCode: b.build?.passedCode ?? a.build?.passedCode } : undefined;
      lessons[id] = { ...a, ...b, ...(reasoning ? { reasoning } : {}), ...(build ? { build } : {}), ...(review ? { review: { ...review,
        proofs: combineProofs([...(a.review?.proofs ?? []), ...(b.review?.proofs ?? [])]) } } : {}) };
    }
    merged.lessons = lessons;
  }
  if (key === autonomyKey) merged.records = { ...first.records, ...second.records };
  if (key === moduleProgressKey || key === labKey) {
    for (const field of ['done', 'passed']) merged[field] = [...new Set([...(first[field] || []), ...(second[field] || [])])];
    for (const field of ['checks', 'completedAt', 'reviews', 'drafts', 'lastByModule']) {
      if (field === 'lastByModule' && key === labKey) continue;
      merged[field] = { ...first[field], ...second[field] };
    }
    // Reopening a criterion wins over stale completed markers.
    merged.done = (merged.done as string[]).filter(id => !Object.entries(merged.checks as object).some(([check, value]) => check.startsWith(`${id}-`) && value === false));
  }
  return parsers[key](merged);
}
export function backupSummary(backup: Backup) {
  const module = parseModuleProgress(backup.data[moduleProgressKey]); const lab = parseLabProgress(backup.data[labKey]);
  const autonomy = Object.values(parseAutonomy(backup.data[autonomyKey]).records);
  const { attempts, lessons } = parseFormation(backup.data[formationKey]);
  const formation = [...Object.values(attempts), ...Object.values(lessons)];
  const desk = parseDesk(backup.data[deskKey]);
  const cases = Object.values(desk.records);
  const reports = Object.values(parseProfessional(backup.data[professionalKey]).records);
  const programs = Object.values(parseStudio(backup.data[studioKey]).lessons);
  const incident = parseIncident(backup.data[incidentKey]);
  const drills = Object.values(parseAdaptive(backup.data[adaptiveKey]));
  const repairs = Object.values(parsePractices(backup.data[practiceStorageKey]));
  return {
    deliveries: [...cases, ...formation, ...reports, ...programs].filter(item => item.completedAt).length +
      module.done.length + lab.done.length + autonomy.filter(verifiedEvidence).length + Number(Boolean(incident?.submitted)),
    evidence: Number(Boolean(desk.firstNote?.trim())) + cases.filter(c => c.note.trim()).length +
      formation.filter(a => a.note.trim()).length + Object.keys(module.drafts).length +
      Object.keys(lab.drafts).length + autonomy.filter(r => r.build.trim()).length +
      reports.filter(r => r.conclusion.trim()).length + drills.filter(d => d.proof).length,
    attempts: Object.keys(parsePractice(backup.data[practiceKey])).length + drills.length + repairs.length,
    drafts: Object.keys(parseDrafts(backup.data[draftKey])).length + programs.length + [stockKey,billingKey].filter(k => backup.data[k]).length +
      reports.filter(r => !r.completedAt).length,
    plan: parsePlan(backup.data[planKey]).day,
  };
}
export function restoreBackup(backup: Backup, preferIncoming: boolean) {
  const before = makeBackup();
  // Keep a recovery point. If durable storage is blocked, do not claim an import was saved.
  if (!writeStored('curva-aberta-backup-recovery-v1', before, 'curva-aberta-backup-recovery')) throw new Error('Não foi possível guardar uma cópia de segurança. Exporte seu progresso e libere o armazenamento antes de importar.');
  const values = Object.entries(backup.data).map(([key, incoming]) => [key, mergeSection(key, before.data[key], incoming, preferIncoming)] as const);
  const saved = values.map(([key, value]) => writeStored(key, value));
  window.dispatchEvent(new Event('curva-aberta-practice-change'));
  window.dispatchEvent(new Event('curva-aberta-backup-restored'));
  return saved.every(Boolean);
}
