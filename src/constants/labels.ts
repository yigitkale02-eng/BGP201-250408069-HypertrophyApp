import type { EquipmentTag, MuscleGroup, ExperienceLevel } from '../types';
export const MUSCLE: Record<MuscleGroup, string> = {
  chest: 'Göğüs',
  back: 'Kanat',
  traps: 'Trapez',
  lower_back: 'Bel',
  front_delts: 'Ön omuz',
  side_delts: 'Yan omuz',
  rear_delts: 'Arka omuz',
  biceps: 'Biceps',
  triceps: 'Triceps',
  forearms: 'Ön kol',
  quads: 'Ön bacak',
  hamstrings: 'Arka bacak',
  glutes: 'Kalça',
  calves: 'Baldır',
  abs: 'Karın',
  obliques: 'Oblik',
  adductors: 'İç bacak',
};
export const EQUIP: Record<EquipmentTag, string> = {
  barbell: 'Halter',
  dumbbell: 'Dambıl',
  bodyweight: 'Vücut ağırlığı',
  band: 'Lastik',
  machine: 'Makine',
  plate_machine: 'Plakalı makine',
  cable: 'Kablo',
  smith: 'Smith',
  ball: 'Top',
  kettlebell: 'Kettlebell',
  roller: 'Rulo',
  other: 'Diğer',
};
export const LEVEL: Record<ExperienceLevel, string> = {
  beginner: 'Başlangıç',
  intermediate: 'Tecrübeli',
  advanced: 'Uzman',
};
export const WEEK = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' });
export const clock = (sec: number) =>
  String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(Math.floor(sec % 60)).padStart(2, '0');
export const today = () => (new Date().getDay() + 6) % 7;
export const numberText = (n: number) => Number(n.toFixed(2)).toLocaleString('tr-TR');
