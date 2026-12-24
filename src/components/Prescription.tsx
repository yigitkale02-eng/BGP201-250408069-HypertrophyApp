import { useState } from 'react';
import { Text, View } from 'react-native';
import type { ProgramExercise } from '../types';
import { resolve } from '../context/WorkoutContext';
import { U } from '../constants/theme';
import { Button, Field, Sheet } from './Ui';
export function Prescription({
  item,
  close,
  apply,
  move,
}: {
  item: ProgramExercise;
  close: () => void;
  apply: (next?: ProgramExercise) => void;
  move?: (n: number) => void;
}) {
  const [sets, setSets] = useState(String(item.sets)),
    [reps, setReps] = useState(String(item.repRange.min)),
    [max, setMax] = useState(String(item.repRange.max)),
    [rir, setRir] = useState(String(item.targetRir.min)),
    [rest, setRest] = useState(String(item.restSeconds ?? 90)),
    [note, setNote] = useState(item.note ?? '');
  const [error, setError] = useState('');
  function submit() {
    const valid = (text: string, lo: number, hi: number) => /^\d+$/.test(text) && Number(text) >= lo && Number(text) <= hi;
    if (
      !valid(sets, 1, 30) ||
      !valid(reps, 1, 100) ||
      !valid(max, +reps, 100) ||
      !valid(rir, 0, 10) ||
      !valid(rest, 0, 900)
    )
      return setError('Set 1–30, tekrar 1–100, RIR 0–10 ve dinlenme 0–900 sn olmalı. Üst tekrar sınırını kontrol et.');
    apply({
      ...item,
      sets: +sets,
      repRange: { min: +reps, max: +max },
      targetRir: { min: +rir, max: +rir },
      restSeconds: +rest,
      note: note.trim() || null,
    });
  }
  return (
    <Sheet open close={close} title="Hareketi düzenle">
      <Text style={U.heading}>{resolve(item)?.name}</Text>
      <View style={U.row}>
        <View style={U.fill}>
          <Field label="Set" keyboardType="number-pad" value={sets} onChangeText={setSets} />
        </View>
        <View style={U.fill}>
          <Field label="Min. tekrar" keyboardType="number-pad" value={reps} onChangeText={setReps} />
        </View>
        <View style={U.fill}>
          <Field label="Maks." keyboardType="number-pad" value={max} onChangeText={setMax} />
        </View>
      </View>
      <View style={U.row}>
        <View style={U.fill}>
          <Field label="RIR" keyboardType="number-pad" value={rir} onChangeText={setRir} />
        </View>
        <View style={U.fill}>
          <Field label="Dinlenme (sn)" keyboardType="number-pad" value={rest} onChangeText={setRest} />
        </View>
      </View>
      <Field label="Not" value={note} onChangeText={setNote} maxLength={240} placeholder="Örn. kontrollü tempo" />
      {!!error && <Text style={U.danger}>{error}</Text>}
      <Button label="Uygula" onPress={submit} />
      {move && (
        <View style={U.row}>
          <Button style={U.fill} mode="dark" small label="Yukarı" icon="arrow-up" onPress={() => move(-1)} />
          <Button style={U.fill} small mode="dark" label="Aşağı" icon="arrow-down" onPress={() => move(1)} />
          <Button small label="Çıkar" mode="quiet" onPress={() => apply()} />
        </View>
      )}
    </Sheet>
  );
}
