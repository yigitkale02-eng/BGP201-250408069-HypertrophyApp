import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import type { WorkoutSet } from '../types';
import { validateSet } from '../utils/validation';
import { Action, Button, Chip } from './Ui';
import { C, U } from '../constants/theme';
export type Values = Pick<WorkoutSet, 'weightKg' | 'reps' | 'rir' | 'setKind'>;
interface Props {
  sets: WorkoutSet[];
  previous?: WorkoutSet;
  target?: number;
  defaultRir?: number;
  save: (v: Values, id?: string) => void;
  remove: (id: string) => void;
  editOnly?: boolean;
}
export function SetTable({ sets, previous, target, defaultRir, save, remove, editOnly }: Props) {
  const [kg, setKg] = useState(String(previous?.weightKg ?? '')),
    [reps, setReps] = useState(String(previous?.reps ?? '')),
    [rir, setRir] = useState(String(previous?.rir ?? defaultRir ?? 2));
  const [editing, edit] = useState(''),
    [warm, toggle] = useState(false),
    [error, report] = useState('');
  function submit() {
    const valid = validateSet(kg, reps, rir);
    if (!valid) return report('Kg 0–500, tekrar 1–100, RIR 0–10 olmalı. Vücut ağırlığı için kg alanına 0 gir.');
    save(
      {
        ...valid,
        setKind: warm ? 'warmup' : (sets.find((s) => s.id === editing && s.setKind !== 'warmup')?.setKind ?? 'working'),
      },
      editing || undefined,
    );
    report('');
    edit('');
    toggle(false);
  }
  return (
    <View style={{ gap: 10 }}>
      <View style={U.row}>
        {['SET', 'KG', 'TEKRAR', 'RIR'].map((t) => (
          <Text key={t} style={[U.note, { flex: t === 'SET' ? 0.56 : 1, textAlign: 'center' }]}>
            {t}
          </Text>
        ))}
        <View style={{ width: 44 }} />
      </View>
      {sets.map((s, i) => (
        <View
          style={[
            U.row,
            {
              borderLeftWidth: 2,
              borderColor: s.id === editing ? C.red : C.green,
              backgroundColor: C.panel,
              borderRadius: 8,
            },
          ]}
          key={s.id}
        >
          <Text style={[U.label, { textAlign: 'center', flex: 0.56 }]}>{s.setKind === 'warmup' ? 'I' : i + 1}</Text>
          {[s.weightKg, s.reps, s.rir].map((n, j) => (
            <Text key={j} style={[U.text, U.fill, { textAlign: 'center' }]} onPress={() => load(s)}>
              {n}
            </Text>
          ))}
          <Action name="create-outline" label={'Set ' + (i + 1) + ' düzenle'} onPress={() => load(s)} />
        </View>
      ))}
      {(!editOnly || !!editing) && (
        <>
          <View style={U.row}>
            <Text style={[U.label, { flex: 0.56, textAlign: 'center' }]}>
              {editing ? sets.findIndex((s) => s.id === editing) + 1 : sets.length + 1}
            </Text>
            {[kg, reps, rir].map((v, i) => (
              <TextInput
                key={i}
                accessibilityLabel={['Kilogram', 'Tekrar', 'RIR'][i]}
                keyboardType={i === 0 ? 'decimal-pad' : 'number-pad'}
                selectTextOnFocus
                placeholder="–"
                placeholderTextColor={C.muted}
                style={[
                  U.input,
                  U.fill,
                  { minWidth: 0, width: 0, textAlign: 'center', paddingHorizontal: 2, borderColor: C.faint },
                ]}
                value={v}
                onChangeText={[setKg, setReps, setRir][i]}
              />
            ))}
            <Action
              name="checkmark"
              label={editing ? 'Seti güncelle' : 'Seti kaydet'}
              style={{ backgroundColor: C.red, borderRadius: 22 }}
              onPress={submit}
            />
          </View>
          {!!error && <Text style={U.danger}>{error}</Text>}
          <View style={[U.between, { flexWrap: 'wrap' }]}>
            <Chip active={warm} text="Isınma" onPress={() => toggle(!warm)} />
            {!!target && <Text style={U.small}>Hedef • {target} set</Text>}
            {!!editing && (
              <>
                <Button small mode="quiet" label="Vazgeç" onPress={() => edit('')} />
                {(!editOnly || sets.length > 1) && (
                  <Action
                    name="trash-outline"
                    color={C.link}
                    label="Seti sil"
                    onPress={() => {
                      remove(editing);
                      edit('');
                    }}
                  />
                )}
              </>
            )}
          </View>
          <Text style={U.small}>RIR, sette yapabileceğini düşündüğün ek tekrar sayısıdır.</Text>
        </>
      )}
    </View>
  );
  function load(s: WorkoutSet) {
    edit(s.id);
    setKg(String(s.weightKg));
    setReps(String(s.reps));
    setRir(String(s.rir));
    toggle(s.setKind === 'warmup');
    report('');
  }
}
