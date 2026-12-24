export type Gender = 'male' | 'female';
export type PrimaryGoal = 'lean_bulk' | 'cut' | 'recomp' | 'strength';
export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';
export type DaysPerWeek = 2 | 3 | 4 | 5 | 6;
export type InjuryType = 'none' | 'shoulder' | 'lower_back' | 'knee' | 'elbow_wrist';
export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'traps'
  | 'lower_back'
  | 'front_delts'
  | 'side_delts'
  | 'rear_delts'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'quads'
  | 'adductors'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'abs'
  | 'obliques';
export type MovementPattern =
  | 'horizontalPress'
  | 'inclinePress'
  | 'overheadPress'
  | 'fly'
  | 'row'
  | 'verticalPull'
  | 'lateralRaise'
  | 'frontRaise'
  | 'rearDeltFly'
  | 'bicepsCurl'
  | 'tricepsExtension'
  | 'squat'
  | 'legPress'
  | 'legExtension'
  | 'legCurl'
  | 'nordicCurl'
  | 'hipHinge'
  | 'hipThrust'
  | 'gluteKickback'
  | 'hipAbduction'
  | 'hipAdduction'
  | 'calfRaise'
  | 'ankleDorsiflexion'
  | 'trunkFlexion'
  | 'hangingLegRaise'
  | 'trunkBrace'
  | 'trunkRotation';
export type Mechanics = 'compound' | 'isolation';
export type EquipmentTag =
  | 'barbell'
  | 'dumbbell'
  | 'smith'
  | 'cable'
  | 'plate_machine'
  | 'bodyweight'
  | 'band'
  | 'machine'
  | 'ball'
  | 'kettlebell'
  | 'other'
  | 'roller';
export type ResistanceProfile = 'lengthened' | 'shortened' | 'balanced';
export type SetKind = 'warmup' | 'working' | 'drop' | 'top' | 'backoff';
export type ProgramTemplateId =
  | 'science'
  | 'ppl_upper'
  | 'powerbuilding'
  | 'upper_lower'
  | 'full_body'
  | 'glute_lower'
  | 'home_dumbbell'
  | 'athletic_hybrid';
export type TrainingEnvironment = 'gym' | 'home';
export interface Range {
  min: number;
  max: number;
}

export interface TargetGoals {
  primaryGoal: PrimaryGoal;
  targetWeightKg: number;
  targetBodyFatPercent: number | null;
}
export interface ExperienceProfile {
  experienceLevel: ExperienceLevel;
  trainingYears: number;
  daysPerWeek: DaysPerWeek;
  priorityMuscleGroups: MuscleGroup[];
  trainingEnvironment?: TrainingEnvironment;
  equipment?: EquipmentTag[];
}
export interface HealthProfile {
  injuries: InjuryType[];
  averageSleepHours: number;
  notes: string;
}
export interface UserProfile {
  measurements?: Measurement[];
  fullName: string;
  gender: Gender;
  age: number;
  heightCm: number;
  currentWeightKg: number;
  bodyFatPercent: number | null;
  targetGoals: TargetGoals;
  experienceProfile: ExperienceProfile;
  healthProfile: HealthProfile;
  progressPhotoUri: string | null;
}
export interface ProfileFormValues {
  fullName: string;
  gender: Gender;
  age: string;
  heightCm: string;
  currentWeightKg: string;
  bodyFatPercent: string;
  primaryGoal: PrimaryGoal;
  targetWeightKg: string;
  targetBodyFatPercent: string;
  experienceLevel: ExperienceLevel;
  trainingYears: string;
  daysPerWeek: DaysPerWeek;
  priorityMuscleGroups: MuscleGroup[];
  trainingEnvironment: TrainingEnvironment;
  equipment: EquipmentTag[];
  injuries: InjuryType[];
  averageSleepHours: string;
  notes: string;
  progressPhotoUri: string | null;
}
export type FormErrors = Partial<Record<keyof ProfileFormValues | 'email' | 'password', string>>;
export type ValidationResult<T> = { ok: true; value: T } | { ok: false; errors: FormErrors };

export interface Exercise {
  id: string;
  name: string;
  mechanics: Mechanics;
  primaryMuscles: MuscleGroup[];
  secondaryMuscles: MuscleGroup[];
  contraindicatedInjuries: InjuryType[];
  safeAlternativeId: string;
  defaultRepRange: Range;
  targetRir: Range;
  equipment: EquipmentTag[];
  mechanicalTensionScore: number;
  stabilityScore: number;
  resistanceProfile: ResistanceProfile;
  recommendedRange: string;
  tempo: string;
  description: string;
  setup: string[];
  breathing: string;
  commonMistakes: string[];
  variationGroup: string;
  movementPattern?: MovementPattern;
  originalName?: string;
  series?: string;
  images?: string[];
  formClip?: { url: string; title: string; mb: number; author: string };
  level?: ExperienceLevel;
  category?: string;
  source?: 'free' | 'wger';
}
export interface ProgramExercise {
  restSeconds?: number;
  externalExercise?: Exercise;
  exerciseId: string;
  sets: number;
  repRange: Range;
  targetRir: Range;
  note: string | null;
}
export interface ProgramDay {
  id: string;
  title: string;
  exercises: ProgramExercise[];
}
export interface WorkoutProgram {
  name?: string;
  schedule?: Record<string, string>;
  library?: SavedProgram[];
  days: ProgramDay[];
  notices: string[];
  createdAt: string;
}

export interface WorkoutSet {
  id: string;
  exerciseId: string;
  weightKg: number;
  reps: number;
  rir: number;
  setKind?: SetKind;
  externalExercise?: Exercise;
}
export interface AuthUser {
  uid: string;
  email: string;
}
export interface ActiveWorkout {
  restUntil?: number;
  title: string;
  day: ProgramDay | null;
  sets: WorkoutSet[];
  readiness: Readiness | null;
  startedAt: number;
}
export interface Readiness {
  sleepQuality: number;
  doms: number;
  soreMuscles: MuscleGroup[];
}
export interface WorkoutDocument {
  duration?: number;
  id: string;
  userId: string;
  date: string;
  title: string;
  sets: WorkoutSet[];
  readiness: Readiness | null;
}

export type VolumeStatus = 'low' | 'optimal' | 'high';
export interface MuscleVolume {
  muscle: MuscleGroup;
  effectiveSets: number;
  status: VolumeStatus;
}
export interface AnalysisReport {
  volumes: MuscleVolume[];
  warnings: string[];
  neglected: MuscleGroup[];
}
export interface CoachContext {
  profile: UserProfile;
  session: AnalysisReport;
  week: AnalysisReport;
  program?: WorkoutProgram | null;
}
export interface OverloadSuggestion {
  weightKg: number;
  reps: number;
  message: string;
}
export interface LibraryExercise extends Exercise {
  safetyKnown: boolean;
}
export interface ExerciseResult {
  exercises: LibraryExercise[];
  isFallback: boolean;
}

export interface AiCoachResponse {
  text: string;
  source: 'gemini' | 'local';
  generatedAt: string;
  apiError?: string | null;
}
export interface AiChatMessage {
  role: 'user' | 'assistant';
  text: string;
}
export interface GeminiResponse {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
}
export interface WgerMuscle {
  id: number;
  name: string;
}
export interface WgerExercise {
  id: number;
  translations: { language: number; name: string }[];
  muscles: WgerMuscle[];
  muscles_secondary: WgerMuscle[];
}
export interface WgerResponse {
  results: WgerExercise[];
}

export type SavedProgram = Omit<WorkoutProgram, 'library'>;
export type Metric =
  | 'weight'
  | 'fat'
  | 'neck'
  | 'shoulder'
  | 'chest'
  | 'arm'
  | 'armL'
  | 'armR'
  | 'waist'
  | 'hip'
  | 'thigh'
  | 'thighL'
  | 'thighR'
  | 'calf'
  | 'calfL'
  | 'calfR';
export type Measurement = { date: string } & Partial<Record<Metric, number>>;
