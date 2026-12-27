import { addDoc, collection, deleteDoc, doc, onSnapshot, query, setDoc, updateDoc, where } from 'firebase/firestore';
import type { UserProfile, WorkoutDocument, WorkoutProgram, WorkoutSet } from '../types';
import { FIRESTORE_DB } from './firebase';

export function firestoreErrorMessage(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string'
      ? error.code
      : 'unknown';
  if (code === 'permission-denied') return 'Bu hesaba erişim izni yok. Firestore kurallarını kontrol et.';
  return 'Kayıt eşitlenemedi. Bağlantını kontrol et (' + code + ').';
}

export const saveProfile = (uid: string, profile: UserProfile): Promise<void> =>
  setDoc(doc(FIRESTORE_DB, 'users', uid), { profile }, { mergeFields: ['profile'] });
export const saveProgram = (uid: string, program: WorkoutProgram | null): Promise<void> =>
  setDoc(doc(FIRESTORE_DB, 'users', uid), { program }, { mergeFields: ['program'] });

export const watchUserDocument = (
  uid: string,
  onChange: (profile: UserProfile | null, program: WorkoutProgram | null) => void,
  onError: (error: unknown) => void,
) =>
  onSnapshot(
    doc(FIRESTORE_DB, 'users', uid),
    (snap) => {
      if (!snap.exists()) {
        onChange(null, null);
        return;
      }
      const data = snap.data() as { profile?: UserProfile; program?: WorkoutProgram } | undefined;
      onChange(data?.profile ?? null, data?.program ?? null);
    },
    onError,
  );

export const addWorkout = async (workout: Omit<WorkoutDocument, 'id'>): Promise<string> =>
  (await addDoc(collection(FIRESTORE_DB, 'workouts'), workout)).id;
export const updateWorkoutSets = (id: string, sets: WorkoutSet[]): Promise<void> =>
  updateDoc(doc(FIRESTORE_DB, 'workouts', id), { sets });
export const deleteWorkout = (id: string): Promise<void> => deleteDoc(doc(FIRESTORE_DB, 'workouts', id));

export const watchWorkouts = (
  uid: string,
  onChange: (list: WorkoutDocument[]) => void,
  onError: (error: unknown) => void,
) =>
  onSnapshot(
    query(collection(FIRESTORE_DB, 'workouts'), where('userId', '==', uid)),
    (snap) => {
      const list = snap.docs.map((d) => ({ ...(d.data() as Omit<WorkoutDocument, 'id'>), id: d.id }));
      onChange(list.sort((a, b) => b.date.localeCompare(a.date)));
    },
    onError,
  );
