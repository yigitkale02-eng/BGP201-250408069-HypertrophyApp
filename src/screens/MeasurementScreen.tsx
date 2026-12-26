import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import type { MeasurementParams } from '../navigation/types';
import { GROUPS, GROUP_NAMES, METRICS, unit } from '../utils/metrics';
import { U } from '../constants/theme';
import { fmtDate, numberText } from '../constants/labels';
import { useAuth } from '../context/AuthContext';
import { Button, Chip, Page, Row, TabsRow } from '../components/Ui';
import { Chart } from '../components/Chart';
import { MeasureForm } from '../components/MeasureForm';
import type { Measurement, Metric } from '../types';
import { PhotoStrip } from '../components/PhotoStrip';
const PERIODS = [30, 90, 180, 365, Infinity];
export default function MeasurementScreen() {
  const { profile, updateProfile } = useAuth();
  const { metric, add } = useLocalSearchParams<MeasurementParams>();
  const [selected, select] = useState<Metric>(metric && Object.hasOwn(METRICS, metric) ? (metric as Metric) : 'neck');
  const [form, open] = useState<Measurement | null>(() => (add ? { date: new Date().toISOString() } : null));
  const [period, choose] = useState(4),
    [since, setSince] = useState(0);
  const all = profile.measurements ?? [];
  const rows = all.filter((r) => r[selected] != null && +new Date(r.date) >= since);
  const group = GROUPS.findIndex((g) => g.includes(selected));
  async function save(next: Measurement | null) {
    const changed = all.filter((r) => r.date !== form?.date);
    if (next) changed.push(next);
    changed.sort((a, b) => b.date.localeCompare(a.date));
    await updateProfile({
      ...profile,
      measurements: changed,
      currentWeightKg: changed.find((r) => r.weight)?.weight ?? 0,
      bodyFatPercent: changed.find((r) => r.fat)?.fat ?? null,
    });
    if (next && !next[selected]) select(Object.keys(next).find((k) => k !== 'date') as Metric);
  }
  return (
    <Page back title="Ölçüler" tabs={<TabsRow items={GROUP_NAMES} index={group} onChange={(g) => select(GROUPS[g][0])} />}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={U.row}>
        {GROUPS[group].map((k) => (
          <Chip text={METRICS[k]} key={k} active={k === selected} onPress={() => select(k)} />
        ))}
      </ScrollView>
      <View style={U.card}>
        <Chart data={rows.map((r) => ({ date: r.date, value: Number(r[selected]) }))} unit={unit(selected)} />
        <View style={U.between}>
          {['1A', '3A', '6A', '1Y', 'Tümü'].map((t, i) => (
            <Text
              style={i === period ? U.link : U.small}
              onPress={() => {
                choose(i);
                setSince(Date.now() - PERIODS[i] * 86400000);
              }}
              key={t}
            >
              {t}
            </Text>
          ))}
        </View>
      </View>
      <View style={U.between}>
        <Text style={U.heading}>Geçmiş</Text>
        <Button small label="Yeni kayıt" icon="add" onPress={() => open({ date: new Date().toISOString() })} />
      </View>
      <View>
        {rows.map((r) => (
          <Row
            title={fmtDate(r.date)}
            key={r.date}
            detail={numberText(Number(r[selected])) + ' ' + unit(selected)}
            onPress={() => open(r)}
          />
        ))}
      </View>
      {all.length > 0 && !form && (
        <>
          <Text style={U.note}>SON ÖLÇÜM FOTOĞRAFLARI</Text>
          <PhotoStrip album={all[0].date.slice(0, 10)} />
        </>
      )}
      {form && <MeasureForm row={form} close={() => open(null)} submit={save} />}
    </Page>
  );
}
