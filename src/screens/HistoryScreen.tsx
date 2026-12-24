import { useMemo, useState } from 'react';
import { SectionList, Text, View, Pressable, ActivityIndicator } from 'react-native';
import { fmtDate, clock, numberText } from '../constants/labels';
import { U, C } from '../constants/theme';
import { useTraining, resolve } from '../context/WorkoutContext';
import { Page, Button, Empty, Sheet, Icon, Field } from '../components/Ui';
import { SetTable } from '../components/SetTable';
import { Analysis } from '../components/Analysis';
export default function HistoryScreen() {
  const { logs, changeLog, error, historyReady } = useTraining();
  const [search, setSearch] = useState('');
  const sections = useMemo(() => {
    const months = new Map<string, typeof logs>();
    const query = search.toLocaleLowerCase('tr-TR').replace(/ı/g, 'i').trim();
    for (const row of logs) {
      const label = new Date(row.date).toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
      if (
        query &&
        ![row.title, fmtDate(row.date), label, ...row.sets.map((s) => resolve(s)?.name ?? s.exerciseId)]
          .join(' ')
          .toLocaleLowerCase('tr-TR')
          .replace(/ı/g, 'i')
          .includes(query)
      )
        continue;
      const items = months.get(label) ?? [];
      items.push(row);
      months.set(label, items);
    }
    return [...months].map(([title, data]) => ({ title, data }));
  }, [logs, search]);
  const [id, select] = useState(''),
    [confirm, ask] = useState(false);
  const log = logs.find((w) => w.id === id);
  return (
    <Page title="Antrenman geçmişi" back scroll={false}>
      {!!error && <Text style={U.danger}>{error}</Text>}
      {logs.length > 0 && (
        <View style={{ paddingHorizontal: 17, paddingVertical: 8 }}>
          <Field
            placeholder="Antrenman, hareket veya tarih ara"
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
          />
        </View>
      )}
      <SectionList
        contentContainerStyle={U.pad}
        sections={sections}
        keyboardShouldPersistTaps="handled"
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section }) => (
          <View style={U.between}>
            <Text style={U.heading}>{section.title}</Text>
            <Text style={U.small}>{section.data.length} antrenman</Text>
          </View>
        )}
        keyExtractor={(w) => w.id}
        ListEmptyComponent={
          !historyReady && !error ? (
            <ActivityIndicator color={C.red} />
          ) : (
            <Empty
              text={logs.length && search.trim() ? 'Eşleşen antrenman yok.' : 'Kaydettiğin antrenmanlar burada görünecek.'}
            />
          )
        }
        renderItem={({ item: w }) => (
          <Pressable style={U.card} onPress={() => select(w.id)}>
            <View style={U.between}>
              <Text style={U.small}>{fmtDate(w.date)}</Text>
              <Icon name="chevron-forward" />
            </View>
            <Text style={U.heading}>{w.title}</Text>
            <Text style={U.text}>
              {w.sets.length} set · {numberText(w.sets.reduce((n, s) => n + s.weightKg * s.reps, 0))} kg ·{' '}
              {clock(w.duration ?? 0)}
            </Text>
          </Pressable>
        )}
      />
      <Sheet
        open={!!log}
        close={() => {
          select('');
          ask(false);
        }}
        title="Antrenman ayrıntısı"
      >
        {log && (
          <>
            <Text style={U.heading}>{log.title}</Text>
            {[...new Set(log.sets.map((s) => s.exerciseId))].map((key) => {
              const rows = log.sets.filter((s) => s.exerciseId === key);
              return (
                <View key={key} style={U.stack}>
                  <Text style={U.label}>{resolve(rows[0])?.name ?? key}</Text>
                  <SetTable
                    sets={rows}
                    editOnly
                    save={(v, idx) =>
                      changeLog(
                        log.id,
                        log.sets.map((s) => (s.id === idx ? { ...s, ...v } : s)),
                      )
                    }
                    remove={(idx) =>
                      changeLog(
                        log.id,
                        log.sets.filter((s) => s.id !== idx),
                      )
                    }
                  />
                </View>
              );
            })}
            <Analysis sets={log.sets} />
            {confirm ? (
              <>
                <Text style={U.danger}>Tüm seans silinsin mi?</Text>
                <Button
                  label="Evet, sil"
                  onPress={async () => {
                    if (await changeLog(log.id)) {
                      setSearch('');
                      ask(false);
                      select('');
                    }
                  }}
                />
                <Button label="Vazgeç" mode="dark" onPress={() => ask(false)} />
              </>
            ) : (
              <Button label="Antrenmanı sil" mode="outline" onPress={() => ask(true)} />
            )}
            {!!error && <Text style={U.danger}>{error}</Text>}
          </>
        )}
      </Sheet>
    </Page>
  );
}
