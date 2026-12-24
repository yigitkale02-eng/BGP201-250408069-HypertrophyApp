import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { readLocal, writeLocal } from '../services/local';
import {
  addWorkout,
  deleteWorkout,
  firestoreErrorMessage,
  saveProgram,
  updateWorkoutSets,
  watchUserDocument,
  watchWorkouts,
} from '../services/firestoreService';
import { findExercise } from '../constants/exerciseDatabase';
import type {
  ActiveWorkout,
  Gender,
  Exercise,
  ProgramDay,
  ProgramExercise,
  WorkoutProgram,
  WorkoutDocument,
  WorkoutSet,
  SavedProgram,
} from '../types';
import { toProgramExercise } from '../utils/programGenerator';

interface LocalData {
  atlasModel?: Gender | null;
  favorites: string[];
  extra: Exercise[];
  custom?: Record<string, ProgramExercise>;
  ratings?: Record<string, number>;
  active: ActiveWorkout | null;
  plans: WorkoutProgram | null;
  logs: WorkoutDocument[];
}
const EMPTY: LocalData = { favorites: [], extra: [], active: null, plans: null, logs: [] };
function useStore() {
  const { user, guest, profile, loginGender } = useAuth();
  const [data, setData] = useState(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [program, setProgram] = useState<WorkoutProgram | null>(null);
  const [receivedHistory, setReceivedHistory] = useState(false);
  const [workouts, setWorkouts] = useState<WorkoutDocument[]>([]);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const key = 'training.' + user?.uid;
  const fail = (e: unknown) => setError(firestoreErrorMessage(e));
  useEffect(() => {
    if (!user) return;
    let live = true;
    readLocal(key, EMPTY)
      .then((v) => {
        if (live) setData(loginGender ? { ...v, atlasModel: null } : v);
      })
      .catch(fail)
      .finally(() => {
        if (live) setLoaded(true);
      });
    const off = guest
      ? null
      : watchWorkouts(
          user.uid,
          (list) => {
            setWorkouts(list);
            setReceivedHistory(true);
          },
          fail,
        );
    const stop = guest ? null : watchUserDocument(user.uid, (_, p) => setProgram(p), fail);
    return () => {
      live = false;
      off?.();
      stop?.();
    };
  }, [user, guest, key, loginGender]);
  useEffect(() => {
    if (loaded) writeLocal(key, data).catch(fail);
  }, [loaded, data, key]);
  const plan = guest ? data.plans : program;
  const logs = guest ? data.logs : workouts;
  const active = data.active;
  function selectAtlas(atlasModel: Gender | null) {
    setData((previous) => ({ ...previous, atlasModel }));
  }
  function toggle(ex: Exercise) {
    setData((d) => ({
      ...d,
      favorites: d.favorites.includes(ex.id) ? d.favorites.filter((i) => i !== ex.id) : [...d.favorites, ex.id],
      extra: ex.source === 'wger' && !d.extra.some((e) => e.id === ex.id) ? [...d.extra, ex] : d.extra,
    }));
  }
  function remember(ex: Exercise) {
    if (ex.source === 'wger') setData((d) => (d.extra.some((e) => e.id === ex.id) ? d : { ...d, extra: [...d.extra, ex] }));
  }
  function customize(item: ProgramExercise) {
    setData((d) => ({ ...d, custom: { ...d.custom, [item.exerciseId]: item } }));
  }
  function rate(id: string, rating: number) {
    setData((d) => ({ ...d, ratings: { ...d.ratings, [id]: rating } }));
  }
  function preset(ex: Exercise) {
    return data.custom?.[ex.id] ?? asItem(ex);
  }
  function setActive(next: ActiveWorkout | null) {
    setData((d) => ({ ...d, active: next }));
  }
  function start(day: ProgramDay) {
    if (!active) setActive({ title: day.title, day, sets: [], readiness: null, startedAt: Date.now() });
  }
  function insert(ex: Exercise) {
    const item = preset(ex);
    const day = active?.day ?? { id: 'free', title: 'Serbest antrenman', exercises: [] };
    const next = day.exercises.some((it) => it.exerciseId === ex.id)
      ? day
      : { ...day, exercises: [...day.exercises, item] };
    if (active) setActive({ ...active, day: next });
    else start(next);
  }
  async function save(next: WorkoutProgram | null) {
    if (!user) return false;
    setError('');
    if (guest) {
      setData((d) => ({ ...d, plans: next }));
      return true;
    }
    try {
      await saveProgram(user.uid, next);
      return true;
    } catch (e) {
      fail(e);
      return false;
    }
  }
  function activate(next: SavedProgram) {
    const all: SavedProgram[] = [];
    if (plan) {
      const { library, ...current } = plan;
      all.push(current, ...(library ?? []));
    }
    return save({ ...next, library: all.filter((it) => it.createdAt !== next.createdAt) });
  }
  async function finish() {
    if (!user || !active?.sets.length || pending) return false;
    const log = {
      userId: user.uid,
      title: active.title,
      date: new Date().toISOString(),
      sets: active.sets,
      readiness: null,
      duration: Math.round((Date.now() - active.startedAt) / 1000),
    };
    setPending(true);
    setError('');
    try {
      if (guest) setData((d) => ({ ...d, logs: [{ ...log, id: log.date }, ...d.logs], active: null }));
      else {
        await addWorkout(log);
        setActive(null);
      }
      return true;
    } catch (e) {
      fail(e);
      return false;
    } finally {
      setPending(false);
    }
  }
  async function changeLog(id: string, sets?: WorkoutSet[]) {
    setError('');
    try {
      if (guest)
        setData((d) => ({
          ...d,
          logs: sets ? d.logs.map((l) => (l.id === id ? { ...l, sets } : l)) : d.logs.filter((l) => l.id !== id),
        }));
      else if (sets) await updateWorkoutSets(id, sets);
      else await deleteWorkout(id);
      return true;
    } catch (e) {
      fail(e);
      return false;
    }
  }
  return {
    plan,
    logs,
    active,
    loaded,
    historyReady: guest ? loaded : receivedHistory,
    error,
    pending,
    atlasModel: data.atlasModel ?? profile.gender ?? 'male',
    selectAtlas,
    favorites: data.favorites,
    extra: data.extra,
    toggle,
    remember,
    customize,
    preset,
    rate,
    ratings: data.ratings ?? {},
    save,
    activate,
    setActive,
    start,
    finish,
    changeLog,
    insert,
  };
}
export const asItem = (ex: Exercise) => ({
  ...toProgramExercise(ex, 3),
  targetRir: ex.name === 'Dumbbell Back Stepping Lunge' || ex.name === 'Weighted Dips' ? ex.targetRir : { min: 2, max: 3 },
  restSeconds: 90,
  ...(!findExercise(ex.id) ? { externalExercise: ex } : {}),
});
export const resolve = (it: { exerciseId: string; externalExercise?: Exercise }) =>
  it.externalExercise ?? findExercise(it.exerciseId);
const Store = createContext<ReturnType<typeof useStore> | null>(null);
export function WorkoutProvider({ children }: { children: ReactNode }) {
  const value = useStore();
  return <Store.Provider value={value}>{children}</Store.Provider>;
}
export function useTraining() {
  const value = useContext(Store);
  if (!value) throw Error('Veri henüz hazır değil');
  return value;
}
