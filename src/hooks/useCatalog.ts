import { useState, useEffect, useMemo } from 'react';
import { womenForm, clipModel } from '../services/formVideo';
import { fetchExercises } from '../services/exerciseApi';
import { EXERCISE_DATABASE } from '../data/exercises';
import type { Exercise, EquipmentTag, MuscleGroup, ExperienceLevel } from '../types';
import { MUSCLE, EQUIP } from '../constants/labels';
import { inZone, type Zone } from '../data/regions';
import { useTraining } from '../context/WorkoutContext';
import { difficulty, lengthType, unilateral } from '../utils/exerciseDetails';
const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ı/g, 'i')
    .replace(/[^a-z0-9]/g, '');
export function useCatalog(zone?: Zone, favs = false) {
  const [search, setSearch] = useState(''),
    [muscle, setMuscle] = useState<MuscleGroup>(),
    [level, setLevel] = useState<ExperienceLevel>(),
    [focus, setFocus] = useState(''),
    [equip, setEquip] = useState<EquipmentTag>();
  const [remote, setRemote] = useState<Exercise[]>([]),
    [loading, setLoading] = useState(true),
    [offline, setOffline] = useState(false);
  const { favorites, extra, atlasModel } = useTraining();
  const [onlyWomen, setOnlyWomen] = useState(false);
  const female = atlasModel === 'female';
  const womenOnly = female && onlyWomen;
  const [revision, setRevision] = useState(0);
  const refresh = () => {
    setLoading(true);
    setRevision((n) => n + 1);
  };
  useEffect(() => {
    let active = true;
    fetchExercises().then((result) => {
      if (!active) return;
      setOffline(result.isFallback);
      if (!result.isFallback) setRemote(result.exercises.filter((e) => e.source === 'wger'));
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [revision]);
  const list = useMemo(() => {
    const q = normalize(search);
    const all = [...EXERCISE_DATABASE, ...extra, ...remote.filter((e) => !extra.some((saved) => saved.id === e.id))];
    const result = all.filter(
      (e) =>
        (!zone || inZone(e, zone)) &&
        (!womenOnly || !!womenForm(e.id) || clipModel(e.id) === 'female') &&
        (!favs || favorites.includes(e.id)) &&
        (!muscle || e.primaryMuscles.includes(muscle) || e.secondaryMuscles.includes(muscle)) &&
        (!level || difficulty(e) === level) &&
        (!focus ||
          (focus === 'Tek taraflı'
            ? unilateral(e)
            : focus === 'Overload'
              ? (e.mechanics === 'compound' && !e.equipment.includes('bodyweight')) || /^Weighted/.test(e.name)
              : lengthType(e) === focus)) &&
        (!equip || e.equipment.includes(equip)) &&
        (!q ||
          normalize(
            [
              e.name,
              e.originalName,
              e.id,
              ...e.primaryMuscles.map((m) => MUSCLE[m]),
              ...e.equipment.map((k) => EQUIP[k]),
            ].join(' '),
          ).includes(q)),
    );
    if (zone || q) {
      const score = (e: Exercise) => {
        if (q && normalize(e.name) === q) return 200;
        if (!zone) return 0;
        if (zone.first === e.id) return 100;
        const focus = e.primaryMuscles[0] === zone.muscle ? 12 : e.primaryMuscles.includes(zone.muscle) ? 6 : 0;
        return focus + (e.series ? 3 : 0);
      };
      result.sort((a, b) => score(b) - score(a));
    }
    return result;
  }, [remote, extra, zone, favs, favorites, muscle, equip, search, level, focus, womenOnly]);
  return {
    list,
    female,
    womenOnly,
    setOnlyWomen,
    search,
    setSearch,
    muscle,
    setMuscle,
    equip,
    setEquip,
    level,
    setLevel,
    focus,
    setFocus,
    refresh,
    loading,
    offline,
  };
}
