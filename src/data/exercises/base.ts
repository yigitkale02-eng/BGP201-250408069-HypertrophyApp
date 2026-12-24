import type { EquipmentTag, Exercise, InjuryType as I, MuscleGroup as M, ResistanceProfile } from '../../types';
import { movementPatternFor, techniqueForPattern } from '../exerciseTechnique';

type Kind = 'heavy' | 'compound' | 'iso' | 'light';
const REPS = { heavy: [5, 8], compound: [6, 10], iso: [6, 10], light: [8, 12] } as const;

const equipmentFor = (id: string): EquipmentTag[] => {
  if (id === 'lateral_raise') return ['dumbbell'];
  if (id === 'rdl') return ['barbell'];
  if (id.includes('band')) return ['band'];
  if (id.includes('cable') || id.includes('pushdown') || id.includes('cross_extension') || id.includes('face_pull')) return ['cable'];
  if (id.includes('smith')) return ['smith'];
  if (id.includes('machine') || ['chest_press', 'leg_press', 'hack_squat', 'belt_squat', 'pec_deck', 'reverse_pec', 'preacher_machine'].includes(id)) return ['plate_machine'];
  if (['pull_up', 'push_up', 'closegrip_pushup', 'nordic', 'dead_bug', 'plank', 'hanging_leg_raise', 'glute_bridge'].includes(id)) return ['bodyweight'];
  if (id.includes('db') || id.includes('dumbbell') || ['incline_curl', 'split_squat', 'hammer_curl', 'goblet_squat', 'reverse_lunge', 'stepup'].includes(id)) return ['dumbbell'];
  if (id.includes('cable')) return ['cable'];
  if (['flat_bench', 'barbell_ohp', 'barbell_row', 'barbell_curl', 'back_squat', 'front_squat', 'incline_bb'].includes(id)) return ['barbell'];
  return ['machine'];
};

const PROFILE: Partial<Record<string, ResistanceProfile>> = {
  incline_db: 'lengthened', incline_bb: 'lengthened', db_rdl: 'lengthened', rdl: 'lengthened', incline_curl: 'lengthened',
  hip_thrust: 'shortened', kickback: 'shortened', leg_extension: 'shortened', cable_fly: 'lengthened', pec_deck: 'shortened',
};

const variationGroup = (id: string): string => {
  if (id.includes('incline') && id.includes('_')) return 'incline_press';
  if (id.includes('press') || id.includes('bench') || id.includes('push_up')) return 'chest_press';
  if (id.includes('row')) return 'row';
  if (id.includes('pulldown') || id.includes('pull_up')) return 'vertical_pull';
  if (id.includes('seated_curl') || id.includes('lying_curl') || id.includes('leg_curl') || id === 'nordic') return 'leg_curl';
  if (id.includes('curl')) return 'biceps_curl';
  if (id.includes('squat') || id.includes('lunge') || id.includes('stepup')) return 'squat';
  if (id.includes('raise') && id.includes('calf')) return 'calf_raise';
  return id.split('_').slice(0, -1).join('_') || id;
};

const ex = (id: string, name: string, kind: Kind, primaryMuscles: M[], secondaryMuscles: M[], contraindicatedInjuries: I[], safeAlternativeId: string): Exercise => {
  const compound = kind === 'heavy' || kind === 'compound';
  const range = REPS[kind];
  const resistanceProfile = PROFILE[id] ?? (kind === 'light' || kind === 'iso' ? 'shortened' : 'balanced');
  const muscleText = primaryMuscles.map((muscle) => MUSCLE_NAMES[muscle]).join(', ');
  const movementPattern = movementPatternFor(id) ?? 'trunkBrace';
  const technique = techniqueForPattern(movementPattern);
  return {
    id, name, primaryMuscles, secondaryMuscles, contraindicatedInjuries, safeAlternativeId,
    mechanics: compound ? 'compound' : 'isolation',
    defaultRepRange: { min: range[0], max: range[1] },
    targetRir: compound ? { min: 1, max: 2 } : { min: 0, max: 1 },
    equipment: equipmentFor(id), mechanicalTensionScore: compound ? 9 : 7, stabilityScore: equipmentFor(id).includes('bodyweight') ? 5 : 8,
    resistanceProfile, recommendedRange: `${range[0]}-${range[1]} tekrar · ${compound ? 'bileşik hareket' : 'izole hareket'}`,
    tempo: '3-1-1-0', description: `${name}, ${muscleText} kaslarını hedefleyen ${compound ? 'bileşik' : 'izole'} bir varyasyondur. Kontrollü tekrarlar ve hedef kasa yakın efor kullan.`,
    setup: technique.setup,
    breathing: technique.breathing,
    commonMistakes: technique.mistakes, variationGroup: variationGroup(id), movementPattern,
  };
};

const MUSCLE_NAMES: Record<M, string> = {
  chest: 'göğüs', back: 'latissimus', traps: 'trapez', lower_back: 'bel çevresi', front_delts: 'ön omuz', side_delts: 'yan omuz',
  rear_delts: 'arka omuz', biceps: 'biceps', triceps: 'triceps', forearms: 'ön kol', quads: 'quadriceps',
  hamstrings: 'hamstring', adductors: 'iç bacak', glutes: 'kalça', calves: 'baldır', abs: 'karın', obliques: 'oblikler',
};

export const EXERCISE_DATABASE: Exercise[] = [
  ex('smith_incline', 'Smith Machine Low Incline Press', 'compound', ['chest'], ['front_delts', 'triceps'], ['shoulder'], 'chest_press'),
  ex('chest_press', 'Plate Loaded Chest Press', 'compound', ['chest'], ['front_delts', 'triceps'], [], 'pec_deck'),
  ex('flat_bench', 'Flat Barbell Bench Press', 'heavy', ['chest'], ['front_delts', 'triceps'], ['shoulder'], 'chest_press'),
  ex('incline_db', 'Incline Dumbbell Press', 'compound', ['chest'], ['front_delts', 'triceps'], ['shoulder'], 'chest_press'),
  ex('pec_deck', 'Pec Deck Fly', 'light', ['chest'], [], [], 'chest_press'),
  ex('cable_fly', 'Cable Fly', 'light', ['chest'], [], ['shoulder'], 'pec_deck'),
  ex('lat_pulldown', 'Lat Pulldown', 'compound', ['back'], ['biceps'], [], 'cable_row'),
  ex('pull_up', 'Pull-Up', 'heavy', ['back'], ['biceps', 'forearms'], ['shoulder', 'elbow_wrist'], 'lat_pulldown'),
  ex('chest_row', 'Chest Supported Wide Grip Row', 'compound', ['back'], ['rear_delts', 'biceps', 'traps', 'forearms'], [], 'cable_row'),
  ex('cable_row', 'Cable Row', 'compound', ['back'], ['biceps', 'traps', 'forearms'], [], 'chest_row'),
  ex('barbell_row', 'Barbell Row', 'compound', ['back'], ['biceps', 'rear_delts', 'traps', 'lower_back', 'forearms'], ['lower_back'], 'chest_row'),
  ex('machine_shoulder', 'Machine Shoulder Press', 'compound', ['front_delts'], ['side_delts', 'triceps'], ['shoulder'], 'cable_lateral'),
  ex('barbell_ohp', 'Barbell Overhead Press', 'heavy', ['front_delts'], ['side_delts', 'triceps'], ['shoulder', 'lower_back'], 'machine_shoulder'),
  ex('lateral_raise', 'Lateral Raise', 'light', ['side_delts'], [], [], 'cable_lateral'),
  ex('cable_lateral', 'Cable Lateral Raise', 'light', ['side_delts'], [], [], 'lateral_raise'),
  ex('reverse_pec', 'Reverse Pec Deck', 'light', ['rear_delts'], [], [], 'face_pull'),
  ex('face_pull', 'Cable Face Pull', 'light', ['rear_delts'], ['traps', 'back'], [], 'reverse_pec'),
  ex('pushdown', 'Triceps Pushdown', 'iso', ['triceps'], [], [], 'cross_extension'),
  ex('cross_extension', 'Cross Body Cable Extension', 'light', ['triceps'], [], [], 'pushdown'),
  ex('overhead_rope', 'Overhead Rope Extension', 'light', ['triceps'], [], ['shoulder', 'elbow_wrist'], 'pushdown'),
  ex('skullcrusher', 'EZ Bar Skullcrusher', 'iso', ['triceps'], [], ['elbow_wrist'], 'pushdown'),
  ex('incline_curl', 'Incline Dumbbell Curl', 'light', ['biceps'], [], ['shoulder'], 'cable_curl'),
  ex('cable_curl', 'Cable Curl', 'iso', ['biceps'], ['forearms'], [], 'preacher_machine'),
  ex('preacher_machine', 'Machine Preacher Curl', 'iso', ['biceps'], [], [], 'cable_curl'),
  ex('barbell_curl', 'Barbell Curl', 'iso', ['biceps'], [], ['elbow_wrist', 'lower_back'], 'cable_curl'),
  ex('leg_press', 'Leg Press', 'compound', ['quads'], ['glutes'], [], 'belt_squat'),
  ex('belt_squat', 'Belt Squat', 'compound', ['quads'], ['glutes'], ['knee'], 'leg_press'),
  ex('hack_squat', 'Hack Squat', 'compound', ['quads'], ['glutes'], ['knee'], 'leg_press'),
  ex('back_squat', 'Barbell Back Squat', 'heavy', ['quads'], ['glutes', 'adductors'], ['knee', 'lower_back'], 'leg_press'),
  ex('split_squat', 'Bulgarian Split Squat', 'compound', ['quads'], ['glutes', 'adductors'], ['knee'], 'leg_press'),
  ex('leg_extension', 'Leg Extension', 'light', ['quads'], [], ['knee'], 'leg_press'),
  ex('seated_curl', 'Seated Leg Curl', 'iso', ['hamstrings'], [], [], 'lying_curl'),
  ex('lying_curl', 'Lying Leg Curl', 'iso', ['hamstrings'], [], [], 'seated_curl'),
  ex('rdl', 'Romanian Deadlift', 'compound', ['hamstrings'], ['glutes', 'lower_back', 'forearms'], ['lower_back'], 'seated_curl'),
  ex('nordic', 'Nordic Curl', 'iso', ['hamstrings'], [], ['knee'], 'seated_curl'),
  ex('hip_thrust', 'Hip Thrust', 'compound', ['glutes'], ['hamstrings'], ['lower_back'], 'kickback'),
  ex('kickback', 'Cable Glute Kickback', 'light', ['glutes'], [], [], 'hip_abduction'),
  ex('hip_abduction', 'Machine Hip Abduction', 'light', ['glutes'], [], [], 'kickback'),
  ex('standing_calf', 'Standing Calf Raise', 'light', ['calves'], [], ['lower_back'], 'seated_calf'),
  ex('seated_calf', 'Seated Calf Raise', 'light', ['calves'], [], [], 'press_calf'),
  ex('press_calf', 'Leg Press Calf Raise', 'light', ['calves'], [], [], 'seated_calf'),
  ex('cable_crunch', 'Cable Crunch', 'light', ['abs'], [], ['lower_back'], 'dead_bug'),
  ex('dead_bug', 'Dead Bug', 'light', ['abs'], [], [], 'cable_crunch'),
  ex('incline_bb', 'Incline Barbell Press', 'heavy', ['chest'], ['front_delts', 'triceps'], ['shoulder'], 'smith_incline'),
  ex('db_bench', 'Dumbbell Bench Press', 'compound', ['chest'], ['front_delts', 'triceps'], ['shoulder'], 'chest_press'),
  ex('smith_flat', 'Smith Machine Flat Press', 'compound', ['chest'], ['front_delts', 'triceps'], [], 'chest_press'),
  ex('low_to_high_cable', 'Low-to-High Cable Fly', 'light', ['chest'], ['front_delts'], ['shoulder'], 'cable_fly'),
  ex('high_to_low_cable', 'High-to-Low Cable Fly', 'light', ['chest'], [], [], 'pec_deck'),
  ex('push_up', 'Push-Up', 'compound', ['chest'], ['front_delts', 'triceps', 'abs'], [], 'chest_press'),
  ex('band_pushup', 'Resistance Band Push-Up', 'compound', ['chest'], ['front_delts', 'triceps'], ['shoulder'], 'push_up'),
  ex('singlearm_cable_row', 'Single-Arm Cable Row', 'compound', ['back'], ['biceps', 'traps', 'forearms'], [], 'cable_row'),
  ex('machine_row', 'Chest-Supported Machine Row', 'compound', ['back'], ['rear_delts', 'biceps', 'traps'], [], 'chest_row'),
  ex('onearm_db_row', 'Single-Arm Dumbbell Row', 'compound', ['back'], ['biceps', 'rear_delts', 'forearms'], ['lower_back'], 'chest_row'),
  ex('straightarm_pulldown', 'Straight-Arm Cable Pulldown', 'light', ['back'], ['triceps'], [], 'lat_pulldown'),
  ex('band_pulldown', 'Resistance Band Pulldown', 'compound', ['back'], ['biceps'], [], 'lat_pulldown'),
  ex('db_shoulder_press', 'Seated Dumbbell Shoulder Press', 'compound', ['front_delts'], ['side_delts', 'triceps'], ['shoulder'], 'machine_shoulder'),
  ex('cable_rear_delt', 'Cable Rear-Delt Fly', 'light', ['rear_delts'], ['traps'], [], 'reverse_pec'),
  ex('lean_away_raise', 'Lean-Away Cable Lateral Raise', 'light', ['side_delts'], [], [], 'cable_lateral'),
  ex('band_face_pull', 'Band Face Pull', 'light', ['rear_delts'], ['traps'], [], 'face_pull'),
  ex('hammer_curl', 'Dumbbell Hammer Curl', 'iso', ['biceps', 'forearms'], [], ['elbow_wrist'], 'cable_curl'),
  ex('preacher_cable_curl', 'Cable Preacher Curl', 'iso', ['biceps'], ['forearms'], [], 'preacher_machine'),
  ex('cable_overhead_triceps', 'Cable Overhead Triceps Extension', 'light', ['triceps'], [], ['shoulder'], 'overhead_rope'),
  ex('closegrip_pushup', 'Close-Grip Push-Up', 'compound', ['triceps'], ['chest', 'front_delts'], ['elbow_wrist'], 'pushdown'),
  ex('band_triceps', 'Band Triceps Pressdown', 'light', ['triceps'], [], [], 'pushdown'),
  ex('front_squat', 'Barbell Front Squat', 'heavy', ['quads'], ['glutes', 'adductors', 'abs'], ['knee', 'lower_back'], 'belt_squat'),
  ex('goblet_squat', 'Dumbbell Goblet Squat', 'compound', ['quads'], ['glutes', 'adductors', 'abs'], ['knee'], 'leg_press'),
  ex('db_rdl', 'Dumbbell Romanian Deadlift', 'compound', ['hamstrings'], ['glutes', 'lower_back', 'forearms'], ['lower_back'], 'seated_curl'),
  ex('hip_hinge_band', 'Banded Good Morning', 'compound', ['hamstrings'], ['glutes', 'lower_back'], ['lower_back'], 'seated_curl'),
  ex('leg_curl', 'Standing Single-Leg Curl', 'iso', ['hamstrings'], [], [], 'seated_curl'),
  ex('reverse_lunge', 'Dumbbell Reverse Lunge', 'compound', ['quads', 'glutes'], ['hamstrings', 'adductors'], ['knee'], 'split_squat'),
  ex('stepup', 'Dumbbell Step-Up', 'compound', ['quads', 'glutes'], ['hamstrings'], ['knee'], 'split_squat'),
  ex('glute_bridge', 'Glute Bridge', 'compound', ['glutes'], ['hamstrings'], ['lower_back'], 'hip_thrust'),
  ex('donkey_calf', 'Donkey Calf Raise', 'light', ['calves'], [], ['lower_back'], 'standing_calf'),
  ex('plank', 'Forearm Plank', 'light', ['abs'], ['glutes'], [], 'dead_bug'),
  ex('pallof_press', 'Cable Pallof Press', 'light', ['abs'], ['obliques'], [], 'dead_bug'),
  ex('hanging_leg_raise', 'Hanging Leg Raise', 'light', ['abs'], ['forearms'], ['shoulder'], 'dead_bug'),
  ex('woodchop', 'Cable Wood Chop', 'light', ['obliques'], ['abs'], [], 'cable_crunch'),
];

export const findExercise = (id: string): Exercise | undefined => EXERCISE_DATABASE.find((e) => e.id === id);

export const MUSCLE_LABELS: Record<M, string> = {
  chest: 'Göğüs', back: 'Latissimus (Kanat)', traps: 'Üst sırt / trapez', lower_back: 'Bel / alt sırt',
  front_delts: 'Ön omuz', side_delts: 'Yan omuz', rear_delts: 'Arka omuz', biceps: 'Biceps',
  triceps: 'Triceps', forearms: 'Ön kol', quads: 'Ön bacak (Quadriceps)', hamstrings: 'Arka bacak (Hamstring)',
  glutes: 'Kalça', calves: 'Baldır (Calf)', abs: 'Karın / core', obliques: 'Oblikler', adductors: 'İç bacak (Adductor)',
};

