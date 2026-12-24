import type { EquipmentTag, Exercise, InjuryType, Mechanics, MovementPattern, MuscleGroup, ResistanceProfile } from '../../types';
import { techniqueForPattern } from '../exerciseTechnique';

export interface ExerciseSpec {
  id: string; name: string; primary: MuscleGroup[]; secondary: MuscleGroup[]; equipment: EquipmentTag[];
  pattern: MovementPattern; variation: string; profile: ResistanceProfile; mechanics: Mechanics; tension: number; stability: number;
  contraindications?: InjuryType[]; reps?: [number, number]; description: string;
}
export const createExercise = (spec: ExerciseSpec): Exercise => {
  const guide = techniqueForPattern(spec.pattern);
  const alternatives: Partial<Record<MuscleGroup, string>> = { chest: 'chest_press', back: 'cable_row', front_delts: 'machine_shoulder', side_delts: 'lateral_raise', rear_delts: 'reverse_pec', biceps: 'cable_curl', triceps: 'pushdown', quads: 'leg_press', hamstrings: 'seated_curl', glutes: 'hip_thrust', calves: 'seated_calf', abs: 'dead_bug', obliques: 'pallof_press', adductors: 'hip_adduction_machine', forearms: 'hammer_curl', traps: 'face_pull', lower_back: 'chest_row' };
  return {
    id: spec.id, name: spec.name, primaryMuscles: spec.primary, secondaryMuscles: spec.secondary,
    contraindicatedInjuries: spec.contraindications ?? [], safeAlternativeId: alternatives[spec.primary[0]] ?? 'chest_press', mechanics: spec.mechanics,
    defaultRepRange: { min: spec.reps?.[0] ?? 8, max: spec.reps?.[1] ?? 12 }, targetRir: spec.mechanics === 'compound' ? { min: 1, max: 3 } : { min: 0, max: 2 },
    equipment: spec.equipment, mechanicalTensionScore: spec.tension, stabilityScore: spec.stability, resistanceProfile: spec.profile, movementPattern: spec.pattern,
    recommendedRange: `${spec.reps?.[0] ?? 8}-${spec.reps?.[1] ?? 12} tekrar · kontrollü ${spec.mechanics === 'compound' ? 'bileşik' : 'izolasyon'} çalışma`,
    tempo: '3-1-1-0', description: spec.description, setup: guide.setup, breathing: guide.breathing, commonMistakes: guide.mistakes, variationGroup: spec.variation,
  };
};
export const createCatalog = (specs: ExerciseSpec[]): Exercise[] => specs.map(createExercise);
