import type { Metric, Measurement, WorkoutDocument } from '../types';
import { resolve } from '../context/WorkoutContext';
export const METRICS: Record<Metric, string> = {
  weight: 'Vücut ağırlığı',
  fat: 'Yağ oranı',
  neck: 'Boyun',
  shoulder: 'Omuz',
  chest: 'Göğüs',
  arm: 'Kol',
  armL: 'Sol kol',
  armR: 'Sağ kol',
  waist: 'Bel',
  hip: 'Kalça',
  thigh: 'Bacak',
  thighL: 'Sol bacak',
  thighR: 'Sağ bacak',
  calf: 'Baldır',
  calfL: 'Sol baldır',
  calfR: 'Sağ baldır',
};
export const GROUPS: Metric[][] = [
  ['neck', 'shoulder', 'chest', 'arm', 'armL', 'armR'],
  ['waist', 'hip', 'weight', 'fat'],
  ['thigh', 'thighL', 'thighR', 'calf', 'calfL', 'calfR'],
];
export const GROUP_NAMES = ['Üst vücut', 'Gövde', 'Alt vücut'];
export const unit = (m: Metric) => (m === 'weight' ? 'kg' : m === 'fat' ? '%' : 'cm');
const SYMMETRY_PAIRS: [Metric, Metric, string][] = [
  ['armL', 'armR', 'Kol'],
  ['thighL', 'thighR', 'Bacak'],
  ['calfL', 'calfR', 'Baldır'],
];

export function symmetry(rows: Measurement[]) {
  return SYMMETRY_PAIRS.flatMap(([left, right, label]) => {
    const row = rows.find((r) => r[left] && r[right]);
    if (!row) return [];
    const a = Number(row[left]),
      b = Number(row[right]);
    return [{ label, difference: Math.abs(a - b), ratio: Math.round((100 * Math.min(a, b)) / Math.max(a, b)) }];
  });
}
export function records(logs: WorkoutDocument[]) {
  const best = new Map<string, { name: string; kg: number; reps: number; date: string }>();
  logs.forEach((w) =>
    w.sets.forEach((s) => {
      if (s.setKind === 'warmup') return;
      const prev = best.get(s.exerciseId);
      if (!prev || prev.kg < s.weightKg || (prev.kg === s.weightKg && prev.reps < s.reps)) {
        best.set(s.exerciseId, { name: resolve(s)?.name ?? s.exerciseId, kg: s.weightKg, reps: s.reps, date: w.date });
      }
    }),
  );
  return [...best.values()].sort((a, b) => b.kg - a.kg);
}
