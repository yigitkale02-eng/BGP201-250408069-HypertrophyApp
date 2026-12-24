import { EXERCISE_DATABASE, MUSCLE_LABELS } from '../constants/exerciseDatabase';
import { movementPatternFor, techniqueForPattern } from '../data/exerciseTechnique';
import type { EquipmentTag, ExerciseResult, LibraryExercise, MuscleGroup } from '../types';

const WGER_API_URL = 'https://wger.de/api/v2/exerciseinfo/?limit=40&language=2';
const MUSCLE_MAP: Record<string, MuscleGroup> = {
  'Pectoralis major': 'chest',
  'Latissimus dorsi': 'back',
  Trapezius: 'traps',
  'Erector spinae': 'lower_back',
  'Anterior deltoid': 'front_delts',
  'Biceps brachii': 'biceps',
  Brachialis: 'biceps',
  'Triceps brachii': 'triceps',
  'Quadriceps femoris': 'quads',
  'Biceps femoris': 'hamstrings',
  'Adductor magnus': 'adductors',
  'Gluteus maximus': 'glutes',
  Gastrocnemius: 'calves',
  Soleus: 'calves',
  'Rectus abdominis': 'abs',
  Brachioradialis: 'forearms',
  'Forearm flexors': 'forearms',
  'Forearm extensors': 'forearms',
};

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const records = (v: unknown): Record<string, unknown>[] => (Array.isArray(v) ? v.filter(isRecord) : []);
const equipmentTags = (value: unknown): EquipmentTag[] => {
  const names = records(value).map((item) => (typeof item.name === 'string' ? item.name.toLocaleLowerCase('en') : ''));
  const tags: EquipmentTag[] = [];
  names.forEach((name) => {
    if (name.includes('barbell')) tags.push('barbell');
    else if (name.includes('dumbbell')) tags.push('dumbbell');
    else if (name.includes('cable')) tags.push('cable');
    else if (name.includes('band')) tags.push('band');
    else if (name.includes('machine')) tags.push('machine');
  });
  return tags.length ? [...new Set(tags)] : ['bodyweight'];
};
const toGroups = (v: unknown): MuscleGroup[] => [
  ...new Set(records(v).flatMap((m) => (typeof m.name === 'string' && MUSCLE_MAP[m.name] ? [MUSCLE_MAP[m.name]] : []))),
];

function parseExercise(raw: Record<string, unknown>): LibraryExercise[] {
  const name = records(raw.translations).find((t) => t.language === 2)?.name;
  const primaryMuscles = toGroups(raw.muscles);
  if (
    typeof raw.id !== 'number' ||
    !Number.isSafeInteger(raw.id) ||
    typeof name !== 'string' ||
    !name.trim() ||
    !primaryMuscles.length
  )
    return [];
  const secondaryMuscles = toGroups(raw.muscles_secondary).filter((m) => !primaryMuscles.includes(m));
  const images = records(raw.images).flatMap((image) => (typeof image.image === 'string' ? [image.image] : []));
  const video = records(raw.videos)
    .filter(
      (v) =>
        v.codec === 'h264' &&
        v.license === 2 &&
        typeof v.license_author === 'string' &&
        !!v.license_author &&
        typeof v.video === 'string' &&
        /^https:\/\/wger\.de\/media\/exercise-video\/\d+\/[a-f0-9-]+\.mp4$/i.test(v.video) &&
        Number(v.width) >= 720 &&
        Number(v.size) > 0,
    )
    .sort((a, b) => Number(a.size) - Number(b.size))[0];
  const equipment = equipmentTags(raw.equipment);
  const compound = secondaryMuscles.length > 0;
  const movementPattern = movementPatternFor(`wger-${String(raw.id)}`, name) ?? 'trunkBrace';
  const technique = techniqueForPattern(movementPattern);
  return [
    {
      id: `wger-${String(raw.id)}`,
      source: 'wger',
      name,
      primaryMuscles,
      secondaryMuscles,
      images,
      ...(video
        ? {
            formClip: {
              url: String(video.video),
              title: name,
              author: String(video.license_author),
              mb: Math.ceil(Number(video.size) / 1e6),
            },
          }
        : {}),
      movementPattern,
      mechanics: compound ? 'compound' : 'isolation',
      contraindicatedInjuries: [],
      safeAlternativeId: '',
      safetyKnown: false,
      defaultRepRange: compound ? { min: 6, max: 10 } : { min: 8, max: 12 },
      targetRir: compound ? { min: 1, max: 2 } : { min: 0, max: 1 },
      equipment,
      mechanicalTensionScore: compound ? 8 : 7,
      stabilityScore: equipment.includes('bodyweight') ? 5 : 8,
      resistanceProfile: 'balanced',
      recommendedRange: compound ? '6-10 tekrar · bileşik hareket' : '10-15 tekrar · izole hareket',
      tempo: '3-1-1-0',
      description: `${name}, ${primaryMuscles.map((muscle) => MUSCLE_LABELS[muscle]).join(', ')} kaslarını hedefler.`,
      setup: technique.setup,
      breathing: technique.breathing,
      commonMistakes: technique.mistakes,
      variationGroup: `wger-${primaryMuscles[0]}`,
    },
  ];
}

export async function fetchExercises(): Promise<ExerciseResult> {
  const local: LibraryExercise[] = EXERCISE_DATABASE.map((e) => ({ ...e, safetyKnown: true }));
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(WGER_API_URL, { signal: controller.signal });
    if (!response.ok) throw new Error(`wger ${response.status}`);
    const body: unknown = await response.json();
    const remote = records(isRecord(body) ? body.results : []).flatMap(parseExercise);
    const names = new Set(local.map((item) => item.name.toLowerCase()));
    const ids = new Set<string>();
    const unique = remote.filter((e) => {
      const name = e.name.trim().toLowerCase();
      if (names.has(name) || ids.has(e.id)) return false;
      ids.add(e.id);
      names.add(name);
      return true;
    });
    return {
      exercises: [...local, ...unique],
      isFallback: remote.length === 0,
    };
  } catch {
    return { exercises: local, isFallback: true };
  } finally {
    clearTimeout(timeout);
  }
}
