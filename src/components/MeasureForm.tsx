import { useState } from 'react';
import { Text, View } from 'react-native';
import { U } from '../constants/theme';
import { fmtDate } from '../constants/labels';
import { GROUP_NAMES, GROUPS, METRICS, unit } from '../utils/metrics';
import type { Measurement, Metric } from '../types';
import { Button, Field, Sheet } from './Ui';
import { PhotoStrip } from './PhotoStrip';
export function MeasureForm({
  row,
  submit,
  close,
}: {
  row: Measurement;
  submit: (next: Measurement | null) => Promise<void>;
  close: () => void;
}) {
  const [values, set] = useState<Partial<Record<Metric, string>>>({});
  const [problem, warn] = useState(''),
    [busy, wait] = useState(false),
    [confirm, ask] = useState(false);
  const value = (k: Metric) => values[k] ?? String(row[k] ?? '');
  async function save(remove = false) {
    const next: Measurement = { date: row.date };
    if (!remove) {
      for (const m of Object.keys(METRICS) as Metric[]) {
        const text = value(m).trim();
        if (!text) continue;
        const n = Number(text.replace(',', '.'));
        if (!Number.isFinite(n) || n <= 0 || n >= (m === 'fat' ? 100 : 1000))
          return warn(METRICS[m] + ' için geçerli bir sayı gir.');
        next[m] = n;
      }
      if (Object.keys(next).length === 1) return warn('En az bir ölçüm gir.');
    }
    wait(true);
    try {
      await submit(remove ? null : next);
      close();
    } catch {
      warn('Ölçü kaydedilemedi. Bağlantını kontrol et.');
    } finally {
      wait(false);
    }
  }
  function field(m: Metric) {
    return (
      <View key={m} style={U.between}>
        <Text style={U.text}>{METRICS[m]}</Text>
        <View style={U.row}>
          <Field
            accessibilityLabel={METRICS[m]}
            keyboardType="decimal-pad"
            placeholder="–"
            value={value(m)}
            style={{ width: 88, textAlign: 'right', height: 40 }}
            onChangeText={(v) => set({ ...values, [m]: v })}
          />
          <Text style={U.small}>{unit(m)}</Text>
        </View>
      </View>
    );
  }
  return (
    <Sheet open full title={Object.keys(row).length > 1 ? 'Ölçümü düzenle' : 'Ölçüm ekle'} close={close}>
      <View style={U.between}>
        <Text style={U.text}>Tarih</Text>
        <Text style={U.text}>{fmtDate(row.date)}</Text>
      </View>
      {field('weight')}
      {field('fat')}
      <Text style={U.note}>İLERLEME FOTOĞRAFLARI</Text>
      <PhotoStrip album={row.date.slice(0, 10)} />
      {GROUPS.map((keys, i) => (
        <View key={i} style={U.card}>
          <Text style={U.note}>{GROUP_NAMES[i].toLocaleUpperCase('tr')}</Text>
          {keys.filter((k) => !['weight', 'fat'].includes(k)).map(field)}
        </View>
      ))}
      {!!problem && <Text style={U.danger}>{problem}</Text>}
      <Button label="Kaydet" busy={busy} onPress={() => save()} />
      {Object.keys(row).length > 1 && (
        <Button
          label={confirm ? 'Evet, ölçümü sil' : 'Ölçümü sil'}
          mode="quiet"
          onPress={() => (confirm ? save(true) : ask(true))}
        />
      )}
    </Sheet>
  );
}
