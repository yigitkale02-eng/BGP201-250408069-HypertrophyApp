import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { C, U } from '../constants/theme';
import { clock, fmtDate } from '../constants/labels';
import { useTraining, resolve } from '../context/WorkoutContext';
import { Action, Button, Page, Sheet, Empty } from '../components/Ui';
import { Media, Info } from '../components/ExerciseMedia';
import { Picker } from '../components/Catalog';
import { SetTable, type Values } from '../components/SetTable';
import { Analysis } from '../components/Analysis';
import { MovementVideo } from '../components/MovementVideo';
import { Timer } from '../components/Timer';
import type { Exercise, WorkoutSet } from '../types';
export default function SessionScreen() {
  const { active, setActive, finish, logs, error, pending, preset } = useTraining();
  const [picked, select] = useState(''),
    [modal, show] = useState('');
  if (!active?.day)
    return (
      <Page title="Antrenman" back>
        <Button label="Programlara git" onPress={() => router.replace('/programs')} />
      </Page>
    );
  const { day, sets } = active,
    items = day.exercises,
    item = items.find((it) => it.exerciseId === picked) ?? items[0],
    ex = item && resolve(item);
  const current = sets.filter((s) => s.exerciseId === ex?.id);
  const history = logs.filter((w) => w.sets.some((s) => s.exerciseId === ex?.id));
  function update(next: WorkoutSet[], restUntil = active?.restUntil ?? 0) {
    if (active) setActive({ ...active, sets: next, restUntil });
  }
  function save(values: Values, id?: string) {
    if (!ex) return;
    if (id) return update(sets.map((s) => (s.id === id ? { ...s, ...values } : s)));
    const seconds = item.restSeconds ?? 90;
    update(
      [
        ...sets,
        {
          ...values,
          id: String(Date.now()),
          exerciseId: ex.id,
          ...(item.externalExercise ? { externalExercise: item.externalExercise } : {}),
        },
      ],
      seconds ? Date.now() + seconds * 1000 : 0,
    );
  }
  function add(list: Exercise[]) {
    if (active) setActive({ ...active, day: { ...day, exercises: [...items, ...list.map(preset)] } });
    select(list[0].id);
  }
  const close = () => show('');
  return (
    <Page back title={active.title} right={<Button small label="Bitir" onPress={() => show('finish')} />}>
      <Timer
        start={active.startedAt}
        until={active.restUntil ?? 0}
        change={(restUntil) => setActive({ ...active, restUntil })}
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={U.row}>
        {items.map((it) => {
          const e = resolve(it);
          if (!e) return null;
          return (
            <Pressable
              accessibilityLabel={e.name}
              key={e.id}
              style={{ padding: 2, borderRadius: 12, borderWidth: 2, borderColor: ex?.id === e.id ? C.red : C.border }}
              onPress={() => select(e.id)}
            >
              <Media ex={e} height={81} />
            </Pressable>
          );
        })}
        <Action name="add" label="Hareket ekle" style={U.round} onPress={() => show('pick')} />
      </ScrollView>
      {ex ? (
        <>
          <Text style={U.title}>{ex.name}</Text>
          <Text style={U.small}>
            {item.sets} set · {item.repRange.min}
            {item.repRange.min !== item.repRange.max ? '–' + item.repRange.max : ''} tekrar · {item.targetRir.min} RIR ·{' '}
            {clock(item.restSeconds ?? 90)} dinlenme
          </Text>
          {!!item.note && <Text style={U.small}>{item.note}</Text>}
          <View style={U.row}>
            <Button small style={U.fill} label="Geçmiş" icon="time-outline" mode="outline" onPress={() => show('past')} />
            <Button
              style={U.fill}
              small
              label="Gösterim"
              icon="play-circle-outline"
              mode="outline"
              onPress={() => show('info')}
            />
          </View>
          <SetTable
            key={ex.id}
            sets={current}
            previous={history[0]?.sets.find((s) => s.exerciseId === ex.id)}
            target={item.sets}
            defaultRir={item.targetRir.min}
            save={save}
            remove={(id) => update(sets.filter((s) => s.id !== id))}
          />
        </>
      ) : (
        <Empty text="İlk hareketini seçerek başla." />
      )}
      <Button mode="dark" label="Egzersiz ekle" icon="add" onPress={() => show('pick')} />
      <Button mode="quiet" label="Antrenmanı iptal et" onPress={() => show('cancel')} />
      {modal === 'pick' && <Picker open close={close} exclude={items.map((it) => it.exerciseId)} add={add} />}
      <Sheet
        open={!!modal && modal !== 'pick'}
        title={
          modal === 'finish'
            ? 'Antrenman özeti'
            : modal === 'cancel'
              ? 'Antrenmanı iptal et'
              : modal === 'past'
                ? 'Geçmiş'
                : 'Egzersiz rehberi'
        }
        close={close}
      >
        {modal === 'finish' && (
          <>
            <Button
              disabled={!sets.length}
              busy={pending}
              label={sets.length ? 'Antrenmanı kaydet' : 'Önce bir set ekle'}
              onPress={async () => {
                if (await finish()) {
                  close();
                  router.replace('/history');
                }
              }}
            />
            {!!error && <Text style={U.danger}>{error}</Text>}
            <Analysis sets={sets} />
          </>
        )}
        {modal === 'info' && ex && (
          <>
            <MovementVideo ex={ex} key={ex.id} height={230} />
            <Info ex={ex} item={item} />
          </>
        )}
        {modal === 'cancel' && (
          <>
            <Text style={U.text}>Bu seanstaki kaydedilmemiş setler silinecek.</Text>
            <Button
              label="Seansı sil"
              onPress={() => {
                setActive(null);
                close();
                router.replace('/programs');
              }}
            />
            <Button label="Devam et" mode="dark" onPress={close} />
          </>
        )}
        {modal === 'past' &&
          (history.length ? (
            history.map((log) => (
              <View key={log.id} style={U.card}>
                <Text style={U.label}>{fmtDate(log.date)}</Text>
                {log.sets
                  .filter((s) => s.exerciseId === ex?.id)
                  .map((s) => (
                    <Text key={s.id} style={U.text}>
                      {s.weightKg} kg × {s.reps} · RIR {s.rir}
                    </Text>
                  ))}
              </View>
            ))
          ) : (
            <Empty text="Bu egzersiz için henüz kayıt yok." />
          ))}
      </Sheet>
    </Page>
  );
}
