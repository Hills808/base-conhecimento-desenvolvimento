import { recommendations, type AdaptiveProgress } from './adaptiveStudy';
import { guidedIds } from './data/guidedCourse';
import { reviewFor } from './data/guidedReview';
import type { FormationProgress } from './formationProgress';
import { evidence, reviewQueue } from './lessonReview';
import type { StudioProgress } from './studioProgress';

export type Competency = {
  id: string;
  skill: string;
  status: 'new' | 'practice' | 'support' | 'solo' | 'retained';
  detail: string;
  action: 'lesson' | 'review' | 'reinforce';
};

export function competencyMap(progress: FormationProgress, adaptive: AdaptiveProgress, studio: StudioProgress = { lessons: {} }): Competency[] {
  const support = new Map(recommendations(progress, adaptive).map(item => [item.id, item]));
  const reviews = new Map(reviewQueue(progress).map(item => [item.id, item]));
  return guidedIds.map(id => {
    const skill = reviewFor(id, 0).skill;
    const issue = support.get(id);
    if (issue) return { id, skill, status: 'support', detail: issue.reason, action: 'reinforce' };

    const lesson = progress.lessons[id];
    const proof = evidence(lesson?.review);
    const pending = reviews.get(id);
    const action = pending || proof.solo || lesson?.review?.proofs.length ? 'review' : 'lesson';
    if (proof.later) return { id, skill, status: 'retained', action,
      detail: 'Duas versões sem pista, separadas por pelo menos 24 horas.' + (pending ? ' ' + pending.reason + '.' : '') };
    if (proof.solo) return { id, skill, status: 'solo', action,
      detail: 'Acerto sem pista registrado. Ainda falta repetir outra versão após 24 horas.' + (pending ? ' ' + pending.reason + '.' : '') };
    if (studio.lessons[id]?.approved) return { id, skill, status: 'practice', action: 'review',
      detail: 'Código do desafio aprovado no editor, com versão recuperável. Teste agora uma revisão sem pistas.' };
    if (lesson?.completedAt || lesson?.review?.proofs.length) return { id, skill, status: 'practice',
      action: pending ? 'review' : action,
      detail: lesson?.review?.proofs.length ? 'Revisão acertada com pista. Tente outra versão sem ajuda.' : 'Prática da aula registrada. Teste agora sem pistas.' };
    if (adaptive[id]?.proof) return { id, skill, status: 'practice', action: 'lesson', detail: 'Reforço concluído. Retome a aula para praticar.' };
    return { id, skill, status: 'new', action: 'lesson',
      detail: 'Sem prática concluída registrada. Comece ou retome a aula.' };
  });
}
