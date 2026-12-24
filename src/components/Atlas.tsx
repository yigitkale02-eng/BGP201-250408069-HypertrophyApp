import { View, Image, Platform } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { FRONT, BACK, zoneName, type Zone } from '../data/regions';
import { useTraining } from '../context/WorkoutContext';
import { C } from '../constants/theme';
import type { MuscleGroup } from '../types';
export type Heat = Partial<Record<MuscleGroup, string>> & Record<string, string | undefined>;
interface Props {
  height: number;
  rear?: boolean;
  heat?: Heat;
  selected?: string;
  onPick?: (zone: Zone) => void;
  crop?: boolean;
}
export function Atlas({ height, rear = false, heat = {}, selected, onPick, crop = false }: Props) {
  const { atlasModel } = useTraining();
  const female = atlasModel === 'female';
  const center = rear ? (female ? 926 : 927) : female ? 325 : 326,
    span = crop ? 526 : 580,
    scale = height / (crop ? 540 : 1230),
    top = crop ? 119 : 0;
  const width = span * scale;
  return (
    <View style={{ height, width, overflow: 'hidden', backgroundColor: C.bg }}>
      <Image
        pointerEvents="none"
        source={female ? require('../../assets/atlas-female.png') : require('../../assets/atlas.png')}
        accessible={!!onPick}
        accessibilityLabel={(female ? 'Kadın' : 'Erkek') + ' kas haritası · ' + (rear ? 'Arka' : 'Ön')}
        resizeMode="stretch"
        style={{
          width: 1254 * scale,
          height: 1254 * scale,
          position: 'absolute',
          left: width / 2 - center * scale,
          top: -top * scale,
        }}
        fadeDuration={0}
      />
      <Svg
        style={{ position: 'absolute', zIndex: 1, top: 0, left: 0 }}
        width={width}
        height={height}
        viewBox={[center - span / 2, top, span, height / scale].join(' ')}
      >
        {[false, true].map((mirror) => (
          <G key={String(mirror)} transform={mirror ? 'translate(' + 2 * center + ' 0) scale(-1 1)' : undefined}>
            {(rear ? BACK : FRONT).map((z, i) => {
              const hit = selected === zoneName(z),
                color = hit ? C.red : (heat[zoneName(z)] ?? heat[z.muscle]);
              const props = {
                d: female ? z.femalePath : z.path,
                fill: color ?? C.white,
                fillOpacity: color ? 0.69 : 0.001,
                stroke: hit ? C.white : C.none,
                strokeWidth: hit ? 3 : 0,
              };
              const choose = onPick ? () => onPick(z) : undefined;
              if (Platform.OS === 'web')
                return (
                  <path
                    key={i}
                    {...props}
                    aria-label={zoneName(z)}
                    onClick={choose}
                    style={{ cursor: onPick ? 'pointer' : 'default' }}
                  />
                );
              return <Path key={i} {...props} onPress={choose} accessibilityLabel={zoneName(z)} />;
            })}
          </G>
        ))}
      </Svg>
    </View>
  );
}
export function Duo({ height, heat, onPick }: { height: number; heat: Heat; onPick?: (z: Zone) => void }) {
  return (
    <View style={{ flexDirection: 'row', alignSelf: 'center', justifyContent: 'center' }}>
      <Atlas height={height} heat={heat} onPick={onPick} />
      <Atlas height={height} rear heat={heat} onPick={onPick} />
    </View>
  );
}
