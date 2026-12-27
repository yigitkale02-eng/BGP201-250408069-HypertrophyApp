import { useState } from 'react';
import { Text, View, useWindowDimensions } from 'react-native';
import { C, S, U } from '../constants/theme';
import { EQUIP, LEVEL, MUSCLE } from '../constants/labels';
import { Duo } from './Atlas';
import { zoneName } from '../data/regions';
import { Icon, type IconName } from './Ui';
import {
  difficulty,
  equipmentText,
  INTENSITY,
  isStatic,
  lengthNote,
  lengthType,
  muscleColors,
  strain,
  unilateral,
} from '../utils/exerciseDetails';
import type { Exercise, ProgramExercise } from '../types';
export function ExerciseDetails({ ex: e, item }: { ex: Exercise; item: ProgramExercise }) {
  const { width } = useWindowDimensions(),
    [selected, setSelected] = useState('');
  const heat = muscleColors(e),
    fatigue = strain(e, item.sets, item.targetRir.min),
    one = unilateral(e);
  const loadable = (e.mechanics === 'compound' && !e.equipment.includes('bodyweight')) || /^Weighted/.test(e.name);
  const tiles: [IconName, string][] = [
    ['cellular', LEVEL[difficulty(e)]],
    ['barbell', e.name === 'Weighted Dips' ? 'Paralel bar' : EQUIP[e.equipment[0]]],
    one
      ? ['git-compare', 'Denge']
      : isStatic(e)
        ? ['timer-outline', 'İzometrik']
        : loadable
          ? ['disc-outline', 'Overload']
          : ['fitness-outline', e.mechanics === 'isolation' ? 'İzolasyon' : 'Bileşik'],
  ];
  if (one) tiles.push(['body-outline', 'Tek taraflı']);
  return (
    <View style={[U.stack, { gap: 18 }]}>
      <View style={[U.wrap, { gap: 9 }]}>
        {tiles.map(([icon, label]) => (
          <View
            key={label}
            style={[
              U.center,
              {
                width: '31%',
                minHeight: 84,
                backgroundColor: C.top,
                borderRadius: 10,
                borderColor: C.border,
                borderWidth: 1,
                gap: 9,
                padding: 5,
              },
            ]}
          >
            <Icon name={icon} size={32} />
            <Text style={[U.text, { fontSize: S.sm, textAlign: 'center' }]}>{label}</Text>
          </View>
        ))}
      </View>
      <View style={{ gap: 5 }}>
        <Text style={U.note}>GEREKLİ EKİPMAN</Text>
        <Text style={U.text}>{equipmentText(e)}</Text>
        {e.name === 'Weighted Dips' && (
          <Text style={U.small}>Temel form videosunda dips ek ağırlık olmadan gösterilir.</Text>
        )}
      </View>
      <View style={{ gap: 12 }}>
        <Text style={U.heading}>MSS Bitkinlik Derecesi</Text>
        <View
          accessibilityLabel={'Tahmini yük ' + fatigue.label}
          style={{ height: 17, borderWidth: 1, borderColor: C.faint }}
        >
          <View style={{ height: '100%', backgroundColor: C.red, width: `${fatigue.score}%` }} />
        </View>
        <Text style={U.label}>{fatigue.label} · Tahmini antrenman yükü</Text>
        <Text style={U.text}>{fatigue.hint}</Text>
        <Text style={U.small}>
          Hareket türü, set ve RIR üzerinden hesaplanır. Merkezi sinir sistemi yorgunluğunu ölçmez.
        </Text>
      </View>
      <View style={{ gap: 9 }}>
        <Duo
          height={Math.max(200, Math.min(width - 39, 410))}
          heat={heat}
          onPick={(z) => {
            const label = zoneName(z);
            const strength = INTENSITY.find((s) => s.color === (heat[label] ?? heat[z.muscle]));
            setSelected(label + ' · ' + (strength?.title ?? 'Bu harekette işaretlenmemiş'));
          }}
        />
        <Text style={[U.label, { textAlign: 'center', color: selected ? C.white : C.muted }]}>
          {selected || 'Kas adını görmek için dokun'}
        </Text>
        <View style={[U.wrap, U.center]}>
          {INTENSITY.map(({ color, title }) => (
            <View key={title} style={[U.row, { gap: 5 }]}>
              <View style={{ width: 11, height: 11, borderRadius: 7, backgroundColor: color }} />
              <Text style={[U.small, { color: C.white }]}>{title}</Text>
            </View>
          ))}
        </View>
      </View>
      <View style={{ gap: 8 }}>
        <Text style={U.heading}>Kas boyu · {lengthType(e)}</Text>
        <Text style={U.text}>{lengthNote(e)}</Text>
      </View>
      <View style={{ gap: 6 }}>
        <Text style={U.note}>ANA KASLAR</Text>
        <Text style={U.text}>{e.primaryMuscles.map((m) => MUSCLE[m]).join(' · ')}</Text>
        {!!e.secondaryMuscles.length && (
          <>
            <Text style={U.note}>YARDIMCI KASLAR</Text>
            <Text style={U.text}>{e.secondaryMuscles.map((m) => MUSCLE[m]).join(' · ')}</Text>
          </>
        )}
        <Text style={U.small}>
          Renkler yaklaşık kas katkısını gösterir. Hareket açısı ve uygulama biçimi bu dağılımı etkiler.
        </Text>
      </View>
      <View style={U.line} />
    </View>
  );
}
