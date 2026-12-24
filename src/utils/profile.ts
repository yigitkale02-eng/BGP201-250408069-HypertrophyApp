import type { UserProfile } from '../types';
export function newProfile(fullName: string): UserProfile {
  return {
    fullName,
    age: 0,
    heightCm: 0,
    currentWeightKg: 0,
    gender: 'male',
    bodyFatPercent: null,
    progressPhotoUri: null,
    targetGoals: { primaryGoal: 'strength', targetWeightKg: 0, targetBodyFatPercent: null },
    healthProfile: { averageSleepHours: 0, injuries: ['none'], notes: '' },
    experienceProfile: {
      experienceLevel: 'beginner',
      trainingEnvironment: 'gym',
      daysPerWeek: 3,
      trainingYears: 0,
      priorityMuscleGroups: [],
      equipment: [],
    },
  };
}
