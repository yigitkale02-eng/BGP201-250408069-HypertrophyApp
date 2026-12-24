import type { FormErrors, ProfileFormValues, UserProfile, ValidationResult, WorkoutSet } from '../types';

const toNumber = (text: string): number =>
  /^\d+(?:[,.]\d+)?$/.test(text.trim()) ? Number(text.trim().replace(',', '.')) : NaN;
const within = (value: number, min: number, max: number): boolean => value >= min && value <= max;

export function validateSet(
  weightText: string,
  repsText: string,
  rirText: string,
): Pick<WorkoutSet, 'weightKg' | 'reps' | 'rir'> | null {
  const weightKg = toNumber(weightText);
  const reps = toNumber(repsText);
  const rir = toNumber(rirText);
  if (
    !within(weightKg, 0, 500) ||
    !Number.isInteger(reps) ||
    !within(reps, 1, 100) ||
    !Number.isInteger(rir) ||
    !within(rir, 0, 10)
  )
    return null;
  return { weightKg, reps, rir };
}

export function validateCredentials(
  email: string,
  password: string,
): ValidationResult<{ email: string; password: string }> {
  const errors: FormErrors = {};
  if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email.trim())) errors.email = 'Geçerli bir e-posta adresi girin.';
  if (password.length < 6) errors.password = 'Şifre en az 6 karakter olmalı.';
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value: { email: email.trim(), password } };
}

export function validateProfile(form: ProfileFormValues): ValidationResult<UserProfile> {
  const errors: FormErrors = {};
  const required = (key: keyof ProfileFormValues, text: string, min: number, max: number, message: string): number => {
    const value = toNumber(text);
    if (!within(value, min, max)) errors[key] = message;
    return value;
  };
  const optionalFat = (key: 'bodyFatPercent' | 'targetBodyFatPercent'): number | null =>
    form[key].trim() === '' ? null : required(key, form[key], 4, 60, 'Yağ oranı %4–%60 arasında olmalı.');

  if (form.fullName.trim().length < 3) errors.fullName = 'Ad soyad en az 3 karakter olmalı.';
  const age = required('age', form.age, 14, 80, 'Yaş 14–80 arasında olmalı.');
  if (!Number.isInteger(age)) errors.age = 'Yaş 14–80 arasında tam sayı olmalı.';
  const heightCm = required('heightCm', form.heightCm, 120, 230, 'Boy 120–230 cm arasında olmalı.');
  const currentWeightKg = required('currentWeightKg', form.currentWeightKg, 35, 250, 'Kilo 35–250 kg arasında olmalı.');
  const targetWeightKg = required('targetWeightKg', form.targetWeightKg, 35, 250, 'Hedef kilo 35–250 kg arasında olmalı.');
  const trainingYears = required(
    'trainingYears',
    form.trainingYears,
    0,
    66,
    'Spor geçmişini yıl olarak girin (6 ay için 0,5).',
  );
  if (trainingYears > age) errors.trainingYears = 'Spor geçmişi yaşınızdan büyük olamaz.';
  const averageSleepHours = required(
    'averageSleepHours',
    form.averageSleepHours,
    4,
    12,
    'Uyku süresi 4–12 saat arasında olmalı.',
  );
  const bodyFatPercent = optionalFat('bodyFatPercent');
  const targetBodyFatPercent = optionalFat('targetBodyFatPercent');
  if (form.injuries.length === 0) errors.injuries = 'Sakatlığınız yoksa "Yok" seçeneğini işaretleyin.';

  if (Object.keys(errors).length) return { ok: false, errors };
  const real = form.injuries.filter((i) => i !== 'none');
  return {
    ok: true,
    value: {
      fullName: form.fullName.trim(),
      gender: form.gender,
      age,
      heightCm,
      currentWeightKg,
      bodyFatPercent,
      targetGoals: { primaryGoal: form.primaryGoal, targetWeightKg, targetBodyFatPercent },
      experienceProfile: {
        experienceLevel: form.experienceLevel,
        trainingYears,
        daysPerWeek: form.daysPerWeek,
        priorityMuscleGroups: form.priorityMuscleGroups,
        trainingEnvironment: form.trainingEnvironment,
        equipment: form.equipment,
      },
      healthProfile: { injuries: real.length ? real : ['none'], averageSleepHours, notes: form.notes.trim() },
      progressPhotoUri: form.progressPhotoUri,
    },
  };
}
