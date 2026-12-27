import { findExercise, MUSCLE_LABELS } from '../constants/exerciseDatabase';
import type {
  AnalysisReport,
  ExperienceLevel,
  Mechanics,
  MuscleGroup,
  Range,
  UserProfile,
  VolumeStatus,
  WorkoutDocument,
  WorkoutSet,
} from '../types';

export const MUSCLES = Object.keys(MUSCLE_LABELS) as MuscleGroup[];
const WEEKLY: Record<ExperienceLevel, Range> = {
  beginner: { min: 4, max: 10 },
  intermediate: { min: 6, max: 12 },
  advanced: { min: 6, max: 12 },
};

const adjustment = (p: UserProfile): number =>
  (p.gender === 'female' ? 1.5 : 0) - (p.targetGoals.primaryGoal === 'cut' ? 1.5 : 0);

export const sessionSetLimit = (p: UserProfile): number =>
  6 + adjustment(p) + (p.experienceProfile.experienceLevel === 'beginner' ? 1 : 0);

export const weeklyRange = (p: UserProfile): Range => {
  const base = WEEKLY[p.experienceProfile.experienceLevel];
  return { min: base.min, max: base.max + adjustment(p) };
};

export function getSetStimulus(mechanics: Mechanics, rir: number, level: ExperienceLevel): number {
  if (level === 'beginner' && rir <= 3) return 1;
  if (mechanics === 'compound') return rir <= 2 ? 1 : rir === 3 ? 0.5 : 0;
  return rir <= 1 ? 1 : rir === 2 ? 0.75 : rir === 3 ? 0.5 : 0;
}

export function calculateEffectiveSets(sets: WorkoutSet[], level: ExperienceLevel): Record<MuscleGroup, number> {
  const totals = Object.fromEntries(MUSCLES.map((m) => [m, 0])) as Record<MuscleGroup, number>;
  sets.forEach((set) => {
    if (set.setKind === 'warmup') return;
    const exercise = set.externalExercise ?? findExercise(set.exerciseId);
    if (!exercise) return;
    const score = getSetStimulus(exercise.mechanics, set.rir, level);
    exercise.primaryMuscles.forEach((m) => {
      totals[m] += score;
    });
    exercise.secondaryMuscles.forEach((m) => {
      totals[m] += score * 0.5;
    });
  });
  return totals;
}

export function detectRestDrops(sets: WorkoutSet[]): string[] {
  return [...new Set(sets.map((s) => s.exerciseId))].flatMap((id) => {
    const [first, second] = sets.filter((s) => s.exerciseId === id);
    if (!second || first.weightKg !== second.weightKg || first.reps === 0) return [];
    if ((first.reps - second.reps) / first.reps <= 0.35) return [];
    return [
      `${findExercise(id)?.name ?? id}: İkinci sette tekrar sayısı düştü. Dinlenme süreni ve hareket formunu gözden geçir.`,
    ];
  });
}

export function detectPlateaus(workouts: WorkoutDocument[]): string[] {
  const history = new Map<string, WorkoutSet[]>();
  [...workouts]
    .sort((a, b) => a.date.localeCompare(b.date))
    .forEach((w) => {
      [...new Set(w.sets.map((s) => s.exerciseId))].forEach((id) => {
        const best = w.sets
          .filter((s) => s.exerciseId === id)
          .reduce((a, b) => (b.weightKg > a.weightKg || (b.weightKg === a.weightKg && b.reps > a.reps) ? b : a));
        history.set(id, [...(history.get(id) ?? []), best]);
      });
    });
  return [...history].flatMap(([id, list]) => {
    const recent = list.slice(-4);
    const stalled =
      recent.length === 4 &&
      recent
        .slice(1)
        .every(
          (s, i) => s.weightKg < recent[i].weightKg || (s.weightKg === recent[i].weightKg && s.reps <= recent[i].reps),
        );
    return stalled
      ? [
          `Plato Uyarısı (${findExercise(id)?.name ?? id}): Hareketi alternatifle değiştir veya 1 hafta Deload (hacmi %40 düşür) uygula.`,
        ]
      : [];
  });
}

const statusOf = (value: number, range: Range): VolumeStatus =>
  value < range.min ? 'low' : value > range.max ? 'high' : 'optimal';

const MUSCLE_GROUPS: MuscleGroup[][] = [
  ['chest', 'front_delts', 'side_delts', 'triceps'],
  ['back', 'rear_delts', 'biceps'],
  ['quads', 'hamstrings', 'glutes', 'calves'],
];

function findNeglected(sets: WorkoutSet[], totals: Record<MuscleGroup, number>): MuscleGroup[] {
  const trained = new Set(sets.flatMap((s) => (s.externalExercise ?? findExercise(s.exerciseId))?.primaryMuscles ?? []));
  return MUSCLE_GROUPS
    .filter((g) => g.some((m) => trained.has(m)))
    .flat()
    .filter((m) => totals[m] === 0);
}

export function analyzeSession(sets: WorkoutSet[], profile: UserProfile): AnalysisReport {
  const totals = calculateEffectiveSets(sets, profile.experienceProfile.experienceLevel);
  const limit = sessionSetLimit(profile);
  const warnings = detectRestDrops(sets);
  MUSCLES.forEach((m) => {
    const count = sets.filter((s) => (s.externalExercise ?? findExercise(s.exerciseId))?.primaryMuscles.includes(m)).length;
    if (count > limit) warnings.push(`${MUSCLE_LABELS[m]}: Aşırı Hacim / CNS Yorgunluğu ve Çöp Hacim (Junk Volume).`);
  });
  if (sets.some((s) => s.exerciseId === 'pushdown') && !sets.some((s) => s.exerciseId === 'overhead_rope')) {
    warnings.push('Triceps uzun başı için baş üstü ekstansiyon eksik (omuz/dirsek uygunsa ekleyin).');
  }
  const volumes = MUSCLES.map((muscle) => ({
    muscle,
    effectiveSets: totals[muscle],
    status: statusOf(totals[muscle], { min: 1, max: limit }),
  }));
  return { volumes, warnings, neglected: findNeglected(sets, totals) };
}

export function analyzeWeek(workouts: WorkoutDocument[], profile: UserProfile, now: Date = new Date()): AnalysisReport {
  const since = now.getTime() - 7 * 86_400_000;
  const week = workouts.filter((w) => new Date(w.date).getTime() > since);
  const totals = calculateEffectiveSets(
    week.flatMap((w) => w.sets),
    profile.experienceProfile.experienceLevel,
  );
  const range = weeklyRange(profile);
  return {
    volumes: MUSCLES.map((muscle) => ({ muscle, effectiveSets: totals[muscle], status: statusOf(totals[muscle], range) })),
    warnings: [...week.flatMap((w) => detectRestDrops(w.sets)), ...detectPlateaus(workouts)],
    neglected: MUSCLES.filter((m) => totals[m] === 0),
  };
}

export function addActiveSetsToWeek(report: AnalysisReport, sets: WorkoutSet[], profile: UserProfile): AnalysisReport {
  if (sets.length === 0) return report;
  const added = calculateEffectiveSets(sets, profile.experienceProfile.experienceLevel);
  const range = weeklyRange(profile);
  const volumes = report.volumes.map((volume) => {
    const effectiveSets = volume.effectiveSets + added[volume.muscle];
    return { muscle: volume.muscle, effectiveSets, status: statusOf(effectiveSets, range) };
  });
  return {
    volumes,
    warnings: [...report.warnings, ...detectRestDrops(sets)],
    neglected: volumes.filter((volume) => volume.effectiveSets === 0).map((volume) => volume.muscle),
  };
}
