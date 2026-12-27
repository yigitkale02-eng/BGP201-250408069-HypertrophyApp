import { mergeSeries } from '../series';
import { EXERCISE_DATABASE as BASE_EXERCISES, MUSCLE_LABELS } from './base';
import { BACK_ARM_EXERCISES } from './backArms';
import { CHEST_SHOULDER_EXERCISES } from './chestShoulders';
import { LEG_CORE_EXERCISES } from './legsCore';
import CATALOG from '../catalog.json';
import type { EquipmentTag, Exercise, MuscleGroup } from '../../types';

export { MUSCLE_LABELS };
export const CORE = [...BASE_EXERCISES, ...CHEST_SHOULDER_EXERCISES, ...BACK_ARM_EXERCISES, ...LEG_CORE_EXERCISES];
const MUSCLE_MAP: Record<string, MuscleGroup> = {
  abdominals: 'abs',
  abductors: 'glutes',
  adductors: 'adductors',
  biceps: 'biceps',
  calves: 'calves',
  chest: 'chest',
  forearms: 'forearms',
  glutes: 'glutes',
  hamstrings: 'hamstrings',
  lats: 'back',
  'lower back': 'lower_back',
  'middle back': 'traps',
  quadriceps: 'quads',
  shoulders: 'front_delts',
  traps: 'traps',
  triceps: 'triceps',
};
const EQUIPMENT: Record<string, EquipmentTag> = {
  'body only': 'bodyweight',
  bands: 'band',
  barbell: 'barbell',
  dumbbell: 'dumbbell',
  cable: 'cable',
  machine: 'machine',
  'e-z curl bar': 'barbell',
  'exercise ball': 'ball',
  'medicine ball': 'ball',
  'foam roll': 'roller',
  kettlebells: 'kettlebell',
};
function convert(row: (typeof CATALOG)[number]): Exercise {
  const groups = (labels: string[]) =>
    Array.from(
      new Set(
        labels
          .map((label) => {
            if (label === 'shoulders' && /rear|reverse|face pull|bent over/i.test(row.name)) return 'rear_delts';
            if (label === 'shoulders' && /lateral|side raise|upright/i.test(row.name)) return 'side_delts';
            if (label === 'abdominals' && /twist|side|oblique|chop/i.test(row.name)) return 'obliques';
            return MUSCLE_MAP[label];
          })
          .filter(Boolean),
      ),
    );
  const primaryMuscles = groups(row.primaryMuscles);
  const secondaryMuscles = groups(row.secondaryMuscles).filter((m) => !primaryMuscles.includes(m));
  return {
    id: 'db-' + row.id,
    name: row.name,
    source: 'free',
    category: row.category,
    primaryMuscles,
    secondaryMuscles,
    equipment: [EQUIPMENT[row.equipment ?? ''] ?? 'other'],
    mechanics: row.mechanic === 'isolation' ? 'isolation' : 'compound',
    level: row.level === 'expert' ? 'advanced' : row.level === 'intermediate' ? 'intermediate' : 'beginner',
    contraindicatedInjuries: [],
    safeAlternativeId: '',
    defaultRepRange: { min: 8, max: 12 },
    targetRir: { min: 2, max: 3 },
    mechanicalTensionScore: 0,
    stabilityScore: 0,
    resistanceProfile: 'balanced',
    recommendedRange: '',
    tempo: '',
    description: row.name + ' · ' + primaryMuscles.map((m) => MUSCLE_LABELS[m]).join(', '),
    setup: row.instructions,
    breathing: '',
    commonMistakes: [],
    variationGroup: row.id,
    images: row.images.map((path) => 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/' + path),
  };
}
export const EXERCISE_DATABASE: Exercise[] = mergeSeries([
  ...CORE,
  ...CATALOG.map(convert).filter((e) => e.primaryMuscles.length > 0),
]);
const BY_ID = new Map(EXERCISE_DATABASE.map((e) => [e.id, e]));
export const findExercise = (id: string) => BY_ID.get(id);
