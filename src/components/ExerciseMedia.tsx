import { useEffect, useState } from 'react';
import { Alert, Image, Linking, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { localForm } from '../data/formClips';
import { useTraining } from '../context/WorkoutContext';
import { clipModel, formLink, womenForm } from '../services/formVideo';
import { Button } from './Ui';
import { PHOTOS } from '../data/photos';
import { Atlas, type Heat } from './Atlas';
import { C, U } from '../constants/theme';
import type { Exercise, ProgramExercise } from '../types';
import { muscleColors } from '../utils/exerciseDetails';
import { ExerciseDetails } from './ExerciseDetails';
export function heatFor(e: Exercise): Heat {
  return muscleColors(e);
}
export const rearView = (e: Exercise) =>
  e.primaryMuscles.some((m) =>
    ['triceps', 'traps', 'back', 'lower_back', 'rear_delts', 'glutes', 'hamstrings', 'calves'].includes(m),
  );
export function Media({
  ex,
  height = 66,
  wide = false,
  play = false,
}: {
  ex: Exercise;
  height?: number;
  wide?: boolean;
  play?: boolean;
}) {
  return <StillMedia key={ex.id} ex={ex} height={height} wide={wide} play={play} />;
}
function StillMedia({ ex, height, wide, play }: { ex: Exercise; height: number; wide: boolean; play: boolean }) {
  const [frame, setFrame] = useState(0),
    [failed, setFailed] = useState('');
  const { atlasModel } = useTraining();
  const female = atlasModel === 'female';
  const link = female ? womenForm(ex.id) : formLink(ex.id);
  const matched = clipModel(ex.id) === atlasModel ? localForm(ex.id) : null;
  const gallery = PHOTOS[ex.id] ?? ex.images?.filter((url) => url.startsWith('https://')).map((uri) => ({ uri })) ?? [];
  const pics =
    !wide && matched
      ? [matched.poster]
      : !female && (play || !link) && gallery.length
        ? gallery
        : link
          ? [{ uri: 'https://i.ytimg.com/vi/' + link.video + '/hqdefault.jpg' }]
          : matched
            ? [matched.poster]
            : [];
  useEffect(() => {
    if (play && pics.length > 1) {
      const timer = setInterval(() => setFrame((i) => i + 1), 1350);
      return () => clearInterval(timer);
    }
  }, [play, pics.length]);
  const ok = pics.length > 0 && failed !== ex.id;
  return (
    <View
      style={[
        U.center,
        {
          height,
          width: wide ? '100%' : height * 0.91,
          borderRadius: wide ? 0 : 9,
          overflow: 'hidden',
          backgroundColor: C.bg,
        },
      ]}
    >
      {ok ? (
        <>
          {wide && (
            <>
              <Image
                source={pics[frame % pics.length]}
                blurRadius={24}
                resizeMode="cover"
                style={{ position: 'absolute', width: '100%', height, opacity: 0.45 }}
              />
              <LinearGradient
                colors={[C.bg, C.none, C.none, C.bg]}
                locations={[0, 0.35, 0.65, 1]}
                style={{ position: 'absolute', width: '100%', height }}
              />
            </>
          )}
          <Image
            source={pics[frame % pics.length]}
            style={{ width: '100%', height }}
            resizeMode={wide ? 'contain' : 'cover'}
            onError={() => setFailed(ex.id)}
            fadeDuration={0}
          />
          {wide && (
            <LinearGradient
              pointerEvents="none"
              colors={[C.bg, C.none, C.none, C.bg]}
              locations={[0, 0.19, 0.81, 1]}
              style={{ position: 'absolute', width: '100%', height }}
            />
          )}
          {play && pics.length > 1 && (
            <View style={[U.row, { position: 'absolute', bottom: 6 }]}>
              {pics.map((_, i) => (
                <View
                  key={i}
                  style={{
                    width: 22,
                    height: 3,
                    borderRadius: 2,
                    backgroundColor: i === frame % pics.length ? C.red : C.faint,
                  }}
                />
              ))}
            </View>
          )}
        </>
      ) : (
        <Atlas
          height={height}
          heat={heatFor(ex)}
          rear={rearView(ex)}
          crop={
            !wide && !ex.primaryMuscles.some((m) => ['calves', 'quads', 'glutes', 'hamstrings', 'adductors'].includes(m))
          }
        />
      )}
    </View>
  );
}
export function Info({ ex, item }: { ex: Exercise; item: ProgramExercise }) {
  const { atlasModel } = useTraining();
  return (
    <View style={U.stack}>
      <ExerciseDetails ex={ex} item={item} />
      <Text style={U.heading}>Hareket notları</Text>

      <Text style={U.text}>{ex.description}</Text>
      {!!ex.setup.length && <Text style={U.note}>{ex.source === 'free' ? 'UYGULAMA • İNGİLİZCE KAYNAK' : 'UYGULAMA'}</Text>}
      {ex.setup.map((text, i) => (
        <View key={i} style={[U.row, { alignItems: 'flex-start' }]}>
          <Text style={U.link}>{i + 1}</Text>
          <Text style={[U.text, U.fill]}>{text}</Text>
        </View>
      ))}
      {!!ex.breathing && <Text style={U.small}>{ex.breathing}</Text>}
      {!!ex.commonMistakes.length && (
        <>
          <Text style={U.note}>SIK YAPILAN HATALAR</Text>
          {ex.commonMistakes.map((t) => (
            <Text key={t} style={U.text}>
              {t}
            </Text>
          ))}
        </>
      )}
      <Button
        label={atlasModel === 'female' ? 'Kadın eğitmenle örnek ara' : 'YouTube’da hareketi ara'}
        icon="open-outline"
        mode="dark"
        onPress={() => {
          Linking.openURL(
            'https://www.youtube.com/results?search_query=' +
              encodeURIComponent(
                ex.name + (atlasModel === 'female' ? ' female exercise demonstration' : ' exercise demonstration'),
              ),
          ).catch(() => Alert.alert('Arama açılamadı', 'Tarayıcı bağlantısını kontrol et.'));
        }}
      />
      <Text style={U.small}>
        Kaynak • {ex.source === 'free' ? 'Free Exercise DB' : ex.source === 'wger' ? 'wger' : 'KaleFit'}
      </Text>
    </View>
  );
}
