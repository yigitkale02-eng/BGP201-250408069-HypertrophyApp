import { useState } from 'react';
import { Text, View, useWindowDimensions } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { C, U } from '../constants/theme';
import { MUSCLE, numberText } from '../constants/labels';
import type { WorkoutSet, MuscleGroup } from '../types';
import { calculateEffectiveSets, MUSCLES } from '../utils/hypertrophyAnalyzer';
import { Duo, type Heat } from './Atlas';
import { Button, Chip } from './Ui';
export function Analysis({ sets, preview = false }: { sets: WorkoutSet[]; preview?: boolean }) {
  const { profile } = useAuth();
  const [muscle, setMuscle] = useState<MuscleGroup>(),
    [more, expand] = useState(false);
  const volume = calculateEffectiveSets(sets, profile.experienceProfile.experienceLevel);
  const top = Math.max(...Object.values(volume), 1);
  const sorted = [...MUSCLES].sort((a, b) => volume[b] - volume[a]);
  const active = sorted.filter((m) => volume[m] > 0);
  const working = sets.filter((s) => s.setKind !== 'warmup').length;
  const heat: Heat = {};
  for (const k of sorted)
    if (volume[k] > 0) heat[k] = volume[k] / top > 0.7 ? C.red : volume[k] / top > 0.35 ? C.gold : C.green;
  const { width } = useWindowDimensions();
  return (
    <View style={U.stack}>
      <View style={U.between}>
        <Text style={U.heading}>{preview ? 'Program analizi' : 'Kas dağılımı'}</Text>
        <Text style={U.small}>{working} set</Text>
      </View>
      <Duo height={Math.min(width - 52, 310)} heat={heat} onPick={(z) => setMuscle(z.muscle)} />
      <View style={[U.row, U.center]}>
        {['Az', 'Orta', 'Yoğun'].map((name, i) => (
          <View key={name} style={U.row}>
            <View style={{ height: 8, width: 8, borderRadius: 4, backgroundColor: [C.green, C.gold, C.red][i] }} />
            <Text style={U.small}>{name}</Text>
          </View>
        ))}
      </View>
      {muscle && (
        <Chip
          active
          text={MUSCLE[muscle] + ' · ' + numberText(volume[muscle]) + ' etkili set'}
          onPress={() => setMuscle(undefined)}
        />
      )}
      {active.length > 0 ? (
        <>
          {(more ? sorted : active.slice(0, 4)).map((m) => (
            <View key={m} style={{ gap: 6 }}>
              <View style={U.between}>
                <Text style={U.label}>{MUSCLE[m]}</Text>
                <Text style={U.small}>{numberText(volume[m])} set</Text>
              </View>
              <View style={{ height: 6, backgroundColor: C.raised, borderRadius: 5 }}>
                <View
                  style={{
                    backgroundColor: heat[m],
                    height: 6,
                    borderRadius: 5,
                    width: ((volume[m] / top) * 100 + '%') as `${number}%`,
                  }}
                />
              </View>
            </View>
          ))}
          <Button mode="dark" small label={more ? 'Daha az göster' : 'Tüm bölgeler'} onPress={() => expand(!more)} />
        </>
      ) : (
        <Text style={U.small}>
          {sets.length
            ? 'Etkili set bulunamadı. Isınma setleri analize katılmaz.'
            : 'İlk setini kaydettiğinde çalıştığın kaslar burada renklenecek.'}
        </Text>
      )}
      <Text style={U.small}>
        {preview ? 'Planlanan setlere göre tahmin. ' : ''}Renkler en çok çalışan bölgeye göre göreli yükü gösterir. Ana
        kaslar RIR’a göre ağırlıklandırılır, yardımcı kaslar yarım sayılır. Isınma setleri hariçtir.
      </Text>
    </View>
  );
}
