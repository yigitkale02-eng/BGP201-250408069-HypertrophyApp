import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useTraining } from '../context/WorkoutContext';
import { useAuth } from '../context/AuthContext';
import { findExercise } from '../data/exercises';
import { PROGRAM_TEMPLATES } from '../data/programTemplates';
import { autoWeek, draft, asSets } from '../utils/plans';
import { U } from '../constants/theme';
import { Action, Button, Chip, Field, Page } from '../components/Ui';
import { ExerciseLine } from '../components/PlanCards';
import { Analysis } from '../components/Analysis';
import { Picker } from '../components/Catalog';
import { Prescription } from '../components/Prescription';
import type { DaysPerWeek, ProgramDay, SavedProgram } from '../types';
import type { EditorParams } from '../navigation/types';
export default function EditorScreen() {
  const { profile } = useAuth(),
    { plan, activate, extra, preset, error } = useTraining();
  const params = useLocalSearchParams<EditorParams>();
  const [p, set] = useState<SavedProgram>(() => {
    if (params.edit && plan)
      return {
        days: plan.days,
        createdAt: plan.createdAt,
        name: plan.name ?? 'Programım',
        notices: plan.notices,
        schedule: plan.schedule ?? autoWeek(plan.days),
      };
    const t = PROGRAM_TEMPLATES.find((t) => t.id === params.template);
    if (t) {
      const next = draft(profile, t.id, Number(params.days) as DaysPerWeek, !!params.single);
      if (next.days.length) return next;
    }
    const ex = params.selected && (findExercise(params.selected) ?? extra.find((e) => e.id === params.selected));
    return {
      name: 'Programım',
      days: [{ id: 'day-1', title: '1. Gün', exercises: ex ? [preset(ex)] : [] }],
      createdAt: new Date().toISOString(),
      notices: [],
    };
  });
  const [index, select] = useState(0),
    [pick, show] = useState(false),
    [edit, setEdit] = useState(-1),
    [analysis, analyze] = useState(false);
  const [busy, setBusy] = useState(false),
    [problem, report] = useState('');
  const day = p.days[index],
    items = day.exercises;
  function update(patch: Partial<ProgramDay>) {
    set({ ...p, days: p.days.map((d, i) => (i === index ? { ...d, ...patch } : d)) });
  }
  function move(offset: number) {
    const to = edit + offset;
    if (to < 0 || to >= items.length) return;
    const next = items.slice();
    next.splice(to, 0, ...next.splice(edit, 1));
    update({ exercises: next });
    setEdit(-1);
  }
  async function submit() {
    if (!p.name?.trim()) return report('Programına bir ad ver.');
    const invalid = p.days.findIndex((d) => !d.title.trim() || !d.exercises.length);
    if (invalid >= 0) {
      select(invalid);
      return report('Her güne bir ad ve en az bir egzersiz ekle.');
    }
    setBusy(true);
    const same = params.edit && plan?.days.map((d) => d.id).join() === p.days.map((d) => d.id).join();
    const ok = await activate({ ...p, name: p.name.trim(), schedule: same && p.schedule ? p.schedule : autoWeek(p.days) });
    setBusy(false);
    if (ok) router.replace('/calendar');
  }
  return (
    <Page
      title={params.edit ? 'Programı düzenle' : 'Program oluştur'}
      back
      right={<Action label="Analiz" name="analytics-outline" onPress={() => analyze(!analysis)} />}
    >
      <Field label="Program adı" value={p.name} maxLength={48} onChangeText={(name) => set({ ...p, name })} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={U.row}>
        {p.days.map((d, i) => (
          <Chip key={d.id} text={String(i + 1) + '. gün'} active={index === i} onPress={() => select(i)} />
        ))}
        {p.days.length < 7 && (
          <Chip
            text="Gün ekle"
            icon="add"
            onPress={() => {
              set({
                ...p,
                days: [...p.days, { id: 'day-' + Date.now(), title: p.days.length + 1 + '. Gün', exercises: [] }],
              });
              select(p.days.length);
            }}
          />
        )}
      </ScrollView>
      <View style={U.row}>
        <View style={U.fill}>
          <Field label="Antrenman adı" value={day.title} maxLength={56} onChangeText={(title) => update({ title })} />
        </View>
        {p.days.length > 1 && (
          <Action
            name="trash-outline"
            label="Günü çıkar"
            onPress={() => {
              set({ ...p, days: p.days.filter((d) => d.id !== day.id) });
              select(0);
            }}
          />
        )}
      </View>
      <View>
        {items.map((it, i) => (
          <ExerciseLine key={it.exerciseId} item={it} edit={() => setEdit(i)} />
        ))}
      </View>
      <Button label="Egzersiz ekle" mode="outline" icon="add" onPress={() => show(true)} />
      <Button
        label={analysis ? 'Analizi kapat' : 'Programı analiz et'}
        mode="dark"
        icon="analytics"
        onPress={() => analyze(!analysis)}
      />
      {analysis && <Analysis sets={asSets(p.days)} preview />}
      <Text style={U.small}>Günler haftaya otomatik dağıtılır. Takvim sekmesinden atamaları değiştirebilirsin.</Text>
      {!!(problem || error) && <Text style={U.danger}>{problem || error}</Text>}
      <Button busy={busy} label="Kaydet ve takvime ata" onPress={submit} />
      {pick && (
        <Picker
          open
          close={() => show(false)}
          add={(list) => update({ exercises: [...items, ...list.map(preset)] })}
          exclude={items.map((e) => e.exerciseId)}
        />
      )}
      {items[edit] && (
        <Prescription
          item={items[edit]}
          move={move}
          close={() => setEdit(-1)}
          apply={(next) => {
            update({ exercises: next ? items.map((v, i) => (i === edit ? next : v)) : items.filter((_, i) => i !== edit) });
            setEdit(-1);
          }}
        />
      )}
    </Page>
  );
}
