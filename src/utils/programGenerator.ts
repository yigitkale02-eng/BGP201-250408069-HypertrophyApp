import { EXERCISE_DATABASE, findExercise, MUSCLE_LABELS } from '../constants/exerciseDatabase';
import type {
  Exercise,
  InjuryType,
  MuscleGroup,
  ProgramDay,
  ProgramExercise,
  ProgramTemplateId,
  Readiness,
  UserProfile,
  WorkoutProgram,
} from '../types';
import { sessionSetLimit } from './hypertrophyAnalyzer';
import { plansForTemplate } from '../data/programTemplates';

const EXTRA: Record<MuscleGroup, string> = {
  chest: 'pec_deck',
  back: 'cable_row',
  traps: 'chest_row',
  lower_back: 'rdl',
  front_delts: 'machine_shoulder',
  side_delts: 'cable_lateral',
  rear_delts: 'face_pull',
  biceps: 'preacher_machine',
  triceps: 'cross_extension',
  forearms: 'cable_curl',
  quads: 'leg_extension',
  adductors: 'goblet_squat',
  hamstrings: 'lying_curl',
  glutes: 'kickback',
  calves: 'seated_calf',
  abs: 'dead_bug',
  obliques: 'woodchop',
};
const INJURY_LABELS: Record<InjuryType, string> = {
  none: '',
  shoulder: 'Omuz',
  lower_back: 'Bel',
  knee: 'Diz',
  elbow_wrist: 'Dirsek/bilek',
};
const UPPER_PUSH = new Set<MuscleGroup>(['chest', 'front_delts', 'side_delts', 'triceps']);
const UPPER_PULL = new Set<MuscleGroup>(['back', 'traps', 'rear_delts', 'biceps', 'forearms', 'lower_back']);
const LOWER_BODY = new Set<MuscleGroup>(['quads', 'adductors', 'hamstrings', 'glutes', 'calves']);

function dayCanCarryPriority(title: string, muscle: MuscleGroup): boolean {
  const normalized = title.toLocaleLowerCase('tr-TR');
  if (/push|itiş/.test(normalized)) return UPPER_PUSH.has(muscle);
  if (/pull|çekiş/.test(normalized)) return UPPER_PULL.has(muscle);
  if (/legs|lower|alt|glute|bacak/.test(normalized))
    return LOWER_BODY.has(muscle) || muscle === 'abs' || muscle === 'obliques';
  if (/full body|ev /.test(normalized)) return true;
  if (/upper|üst|full body|strength a|strength c|ev /.test(normalized))
    return UPPER_PUSH.has(muscle) || UPPER_PULL.has(muscle);
  return false;
}

export const isSafe = (e: Exercise, injuries: InjuryType[]): boolean =>
  !e.contraindicatedInjuries.some((i) => injuries.includes(i));

export const getAlternatives = (exerciseId: string, injuries: InjuryType[]): Exercise[] => {
  const current = findExercise(exerciseId);
  if (!current) return [];
  return EXERCISE_DATABASE.filter(
    (e) => e.id !== exerciseId && isSafe(e, injuries) && e.primaryMuscles.some((m) => current.primaryMuscles.includes(m)),
  );
};

export const toProgramExercise = (e: Exercise, sets: number, note: string | null = null): ProgramExercise => ({
  exerciseId: e.id,
  sets,
  repRange: e.defaultRepRange,
  targetRir: e.targetRir,
  note,
});

export function generateProgram(profile: UserProfile, templateId: ProgramTemplateId = 'science'): WorkoutProgram {
  const { injuries } = profile.healthProfile;
  const { priorityMuscleGroups, experienceLevel } = profile.experienceProfile;
  const notices = new Set<string>();
  const limit = sessionSetLimit(profile);

  const equipment =
    profile.experienceProfile.equipment ??
    (profile.experienceProfile.trainingEnvironment === 'home' ? ['dumbbell', 'bodyweight', 'band'] : []);
  const hasEquipment = (exercise: Exercise) =>
    equipment.length === 0 || exercise.equipment.some((item) => equipment.includes(item));
  const adaptedTemplate =
    templateId === 'science' && profile.experienceProfile.trainingEnvironment === 'home' ? 'home_dumbbell' : templateId;
  const plans = plansForTemplate(adaptedTemplate, profile.experienceProfile.daysPerWeek, experienceLevel === 'beginner');
  const days: ProgramDay[] = plans.map(([title, ids], index) => {
    const used: Partial<Record<MuscleGroup, number>> = {};
    const planned = new Set(ids);
    if (index < 2) {
      priorityMuscleGroups
        .filter((m) => dayCanCarryPriority(title, m))
        .filter((m) => !ids.some((id) => findExercise(id)?.primaryMuscles.includes(m)))
        .forEach((m) => planned.add(EXTRA[m]));
    }
    const chosen = new Set<string>();
    const exercises: ProgramExercise[] = [];

    planned.forEach((id) => {
      const original = findExercise(id);
      if (!original) return;
      let exercise: Exercise | undefined = original;
      let note: string | null = null;
      if (!isSafe(original, injuries) || !hasEquipment(original)) {
        const preferred = findExercise(original.safeAlternativeId);
        exercise =
          preferred && isSafe(preferred, injuries) && hasEquipment(preferred) && !chosen.has(preferred.id)
            ? preferred
            : getAlternatives(id, injuries).find((e) => !chosen.has(e.id) && hasEquipment(e));
        const cause = injuries
          .filter((i) => original.contraindicatedInjuries.includes(i))
          .map((i) => INJURY_LABELS[i])
          .join(', ');
        const reason = !hasEquipment(original) ? 'ekipman tercihiniz' : `${cause} hassasiyetiniz`;
        note = exercise
          ? `${reason} nedeniyle ${original.name} yerine ${exercise.name} seçildi.`
          : `${reason} nedeniyle ${original.name} çıkarıldı.`;
        notices.add(note);
      }
      if (!exercise || chosen.has(exercise.id)) return;
      const priority = exercise.primaryMuscles.some((m) => priorityMuscleGroups.includes(m));
      const wanted = priority || exercise.mechanics === 'compound' || experienceLevel === 'beginner' ? 2 : 1;
      const room = Math.min(...exercise.primaryMuscles.map((m) => limit - (used[m] ?? 0)));
      const sets = Math.min(wanted, Math.floor(room));
      if (sets < 1) {
        notices.add(
          `${title}: ${exercise.primaryMuscles.map((m) => MUSCLE_LABELS[m]).join(', ')} için seans sınırı doldu.`,
        );
        return;
      }
      exercise.primaryMuscles.forEach((m) => {
        used[m] = (used[m] ?? 0) + sets;
      });
      chosen.add(exercise.id);
      exercises.push(toProgramExercise(exercise, sets, note));
    });
    return { id: `day-${index + 1}`, title: `${index + 1}. Gün: ${title}`, exercises };
  });

  return { days, notices: [...notices], createdAt: new Date().toISOString() };
}

export function applyReadiness(day: ProgramDay, readiness: Readiness): ProgramDay {
  if (readiness.doms < 4) return day;
  const exercises = day.exercises
    .map((item) => {
      const sore = findExercise(item.exerciseId)?.primaryMuscles.some((m) => readiness.soreMuscles.includes(m));
      return sore ? { ...item, sets: item.sets - 1 } : item;
    })
    .filter((item) => item.sets > 0);
  return { ...day, exercises };
}
