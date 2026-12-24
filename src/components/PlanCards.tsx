import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { C, U } from '../constants/theme';
import { Action, Button, Icon } from './Ui';
import { Media } from './ExerciseMedia';
import { useTraining, resolve } from '../context/WorkoutContext';
import type { ProgramDay, ProgramExercise } from '../types';
import { daySummary } from '../utils/plans';
import { clock } from '../constants/labels';
export function ExerciseLine({ item, edit }: { item: ProgramExercise; edit?: () => void }) {
  const ex = resolve(item);
  if (!ex) return null;
  return (
    <View style={[U.row, U.divider]}>
      <Media ex={ex} />
      <View style={[U.fill, { gap: 4 }]}>
        <Text style={U.label}>{ex.name}</Text>
        <Text style={U.small}>
          {item.sets} set · {item.repRange.min}
          {item.repRange.max !== item.repRange.min ? '–' + item.repRange.max : ''} tekrar · {item.targetRir.min} RIR
        </Text>
        <Text style={U.small}>{clock(item.restSeconds ?? 90)} dinlenme</Text>
        {!!item.note && <Text style={U.small}>{item.note}</Text>}
      </View>
      {edit && <Action label={ex.name + ' düzenle'} name="create-outline" onPress={edit} />}
    </View>
  );
}
export function DayCard({ day, open, toggle }: { day: ProgramDay; open: boolean; toggle: () => void }) {
  const { start, active } = useTraining();
  return (
    <View style={U.outline}>
      <Pressable onPress={toggle} style={U.between}>
        <View style={[U.fill, { gap: 5 }]}>
          <Text style={U.label}>{day.title}</Text>
          <Text style={U.small}>{daySummary(day)}</Text>
        </View>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} size={18} />
      </Pressable>
      {open && (
        <View>
          {day.exercises.map((it) => (
            <ExerciseLine item={it} key={it.exerciseId} />
          ))}
        </View>
      )}
      <Button
        mode={open ? 'red' : 'dark'}
        small
        label={active ? 'Antrenmana dön' : 'Antrenmanı başlat'}
        icon="play"
        onPress={() => {
          start(day);
          router.push('/session');
        }}
      />
    </View>
  );
}
export function Week({
  value,
  onPick,
  schedule,
}: {
  value: number;
  onPick: (n: number) => void;
  schedule?: Record<string, string>;
}) {
  return (
    <View style={[U.row, { gap: 6 }]}>
      {['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map((name, i) => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={name}
          onPress={() => onPick(i)}
          key={name}
          style={[
            U.center,
            U.fill,
            {
              borderRadius: 9,
              backgroundColor: i === value ? C.red : C.bg,
              borderWidth: 1,
              borderColor: i === value ? C.red : C.faint,
              height: 63,
              gap: 3,
            },
          ]}
        >
          <Text style={U.heading}>{name[0]}</Text>
          <Text style={[U.small, { color: C.white }]}>{name}</Text>
          <View
            style={{
              width: 12,
              height: 3,
              borderRadius: 2,
              backgroundColor: schedule?.[i] ? (i === value ? C.white : C.red) : C.none,
            }}
          />
        </Pressable>
      ))}
    </View>
  );
}
