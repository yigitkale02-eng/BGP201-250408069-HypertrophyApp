import { PROGRAM_TEMPLATES } from '../data/programTemplates';
import { generateProgram } from './programGenerator';
import type { DaysPerWeek, ProgramDay, ProgramTemplateId, UserProfile, WorkoutSet } from '../types';
export const COUNTS: DaysPerWeek[] = [2, 3, 4, 5, 6];
export const TEMPLATES = PROGRAM_TEMPLATES.flatMap((t) =>
  COUNTS.map((count) => ({ ...t, count, name: t.title + ' · ' + count + ' gün' })),
);
export const draft = (profile: UserProfile, id: ProgramTemplateId, count: DaysPerWeek, single = false) => {
  const p = generateProgram({ ...profile, experienceProfile: { ...profile.experienceProfile, daysPerWeek: count } }, id);
  const days = p.days.filter((d) => d.exercises.length).slice(0, single ? 1 : count);
  return { ...p, days, name: PROGRAM_TEMPLATES.find((t) => t.id === id)?.title ?? 'Programım', schedule: autoWeek(days) };
};
export function autoWeek(days: ProgramDay[]) {
  return Object.fromEntries(days.slice(0, 7).map((d, i) => [Math.floor((i * 7) / Math.min(days.length, 7)), d.id]));
}
export const asSets = (days: ProgramDay[]): WorkoutSet[] =>
  days.flatMap((day) =>
    day.exercises.flatMap((item) =>
      Array.from({ length: item.sets }, (_, i) => ({
        id: item.exerciseId + i,
        exerciseId: item.exerciseId,
        externalExercise: item.externalExercise,
        weightKg: 0,
        reps: item.repRange.min,
        rir: item.targetRir.min,
      })),
    ),
  );
export function daySummary(day: ProgramDay) {
  return day.exercises.length + ' egzersiz  ·  ' + day.exercises.reduce((n, e) => n + e.sets, 0) + ' set';
}
