import { useState, useEffect } from 'react';
import { View, Text, Platform, Linking, Alert, Pressable } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useTraining } from '../context/WorkoutContext';
import { U, C } from '../constants/theme';
import { Button, Action, Icon, Chip } from './Ui';
import { savedClip, chooseClip, forgetClip } from '../services/videoLibrary';
import { formLink, remoteForm, womenForm, clipModel } from '../services/formVideo';
import { localForm } from '../data/formClips';
import { PHOTOS } from '../data/photos';
import { FormModel } from './FormModel';
import { FormPlayer, YoutubeForm } from './FormPlayer';
import { Media, heatFor } from './ExerciseMedia';
import { Duo } from './Atlas';
import type { Exercise } from '../types';

type Mode = 'model' | 'preview' | 'hd' | 'women' | 'youtube' | 'remote' | 'steps' | 'own';
type Props = { ex: Exercise; height: number };
export function MovementVideo(props: Props) {
  const { atlasModel } = useTraining();
  return <Viewer key={props.ex.id + atlasModel} {...props} female={atlasModel === 'female'} />;
}
function Viewer({ ex, height, female }: Props & { female: boolean }) {
  const { user } = useAuth();
  const id = ex.id;
  const key = 'clip.' + user?.uid + '.' + id;
  const local = localForm(id);
  const model = clipModel(id);
  const sameModel = model === (female ? 'female' : 'male');
  const clip = remoteForm(id, ex.formClip);
  const video = formLink(id);
  const women = womenForm(id);
  const [own, setOwn] = useState(''),
    [busy, wait] = useState(false),
    [error, report] = useState(''),
    [attempt, increment] = useState(0),
    [mode, select] = useState<Mode>(local && sameModel ? 'hd' : !female && clip ? 'remote' : !female && video && ex.equipment.includes('smith') ? 'youtube' : (female ? women : video) ? 'preview' : 'model');
  useEffect(() => {
    let live = true;
    if (Platform.OS !== 'web')
      savedClip(key)
        .then((uri) => {
          if (live) setOwn(uri);
        })
        .catch(() => {
          if (live) report('Cihaz videosu açılamadı.');
        });
    return () => {
      live = false;
    };
  }, [key]);
  async function pick() {
    wait(true);
    report('');
    try {
      const path = await chooseClip(key);
      if (path) {
        setOwn(path);
        select('own');
      }
    } catch {
      report('Video eklenemedi. Galeri erişimini ve boş alanı kontrol et.');
    } finally {
      wait(false);
    }
  }
  function remove() {
    Alert.alert('Klip kaldırılsın mı?', 'Yalnızca KaleFit içindeki kopya kaldırılır. Galerideki video korunur.', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Kaldır',
        style: 'destructive',
        onPress: async () => {
          select('preview');
          try {
            await forgetClip(key);
            setOwn('');
          } catch {
            report('Klip kaldırılamadı.');
          }
        },
      },
    ]);
  }
  const specific = female && !!women;
  const start: Mode | undefined = specific
    ? 'women'
    : local && sameModel
      ? 'hd'
      : clip
        ? 'remote'
        : video
          ? 'youtube'
          : local
            ? 'hd'
            : undefined;
  const canShowSteps = (PHOTOS[id]?.length || ex.images?.length || 0) > 1;
  const active = mode === 'hd' ? local?.source : mode === 'own' ? own : mode === 'remote' ? clip?.url : undefined;
  const link = mode === 'women' ? women : mode === 'youtube' ? video : undefined;
  const alternate = female && !specific && !sameModel;
  const title = alternate
    ? 'Genel video'
    : specific
      ? 'Kadın eğitmen'
      : start === 'remote'
        ? 'Video · ' + clip?.mb + ' MB'
        : 'Formu izle';
  const label = mode === 'hd' ? id==='machine_incline_press'?'1080p · Goulart · CC BY-SA':'HD 720p · Çevrimdışı' : mode === 'own' ? 'Kişisel klip' : 'wger · ' + clip?.mb + ' MB';
  const archive = mode === 'hd' || mode === 'remote' || mode === 'own';
  const tabs: [Mode, string][] = [['model', female ? 'Kadın modeli' : 'Erkek modeli']];
  if (local && sameModel) tabs.push(['hd', 'HD form']);
  if (women && female) tabs.push(['women', 'Kadın eğitmen']);
  if (clip) tabs.push(['remote', 'wger · ' + clip.mb + ' MB']);
  if (video && (!female || video.video !== women?.video)) tabs.push(['youtube', female ? 'Genel video' : 'YouTube']);
  if (local && !sameModel && !video && !clip) tabs.push(['hd', 'Genel video']);
  if (canShowSteps && !female) tabs.push(['steps', 'Aşamalar']);
  if (own) tabs.push(['own', 'Klibim']);
  return (
    <View style={{ gap: 8, paddingBottom: 4 }}>
      {mode === 'model' ? (
        <>
          <FormModel ex={ex} height={height} />
          <Text style={[U.small, { paddingHorizontal: 14 }]}>
            Şematik gösterim. Ekipman ve hareketin bazı ayrıntıları farklı olabilir.
          </Text>
        </>
      ) : active && archive ? (
        <FormPlayer
          key={String(active) + '-' + attempt}
          source={active}
          height={height}
          label={label}
          retry={() => increment((x) => x + 1)}
        />
      ) : link ? (
        <YoutubeForm key={link.video} link={link} height={height} />
      ) : mode === 'steps' ? (
        <Media ex={ex} height={height} wide play />
      ) : (
        <View style={[U.center, { height, backgroundColor: C.bg }]}>
          {alternate ? <Duo heat={heatFor(ex)} height={height - 10} /> : <Media ex={ex} height={height} wide />}
          {start && !alternate && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={title}
              onPress={() => select(start)}
              style={[
                U.row,
                U.center,
                {
                  position: 'absolute',
                  bottom: 14,
                  borderRadius: 30,
                  padding: 7,
                  paddingRight: 16,
                  backgroundColor: C.veil,
                },
              ]}
            >
              <View style={[U.round, { backgroundColor: C.red, height: 34, width: 34 }]}>
                <Icon name="play" size={17} />
              </View>
              <Text style={U.label}>{title}</Text>
            </Pressable>
          )}
        </View>
      )}
      {mode === 'preview' && alternate && (
        <View style={{ paddingHorizontal: 14, gap: 7 }}>
          <Text style={U.small}>Bu harekette kadın modeliyle kas haritası var. Video genel gösterimdir.</Text>
          <Button
            label="Kadın eğitmenle ara"
            small
            mode="dark"
            icon="search"
            onPress={() =>
              Linking.openURL(
                'https://www.youtube.com/results?search_query=' +
                  encodeURIComponent(ex.name + ' female exercise demonstration'),
              ).catch(() => report('Arama açılamadı.'))
            }
          />
        </View>
      )}
      {!!link?.variant && <Text style={[U.small, { paddingHorizontal: 15 }]}>Temel form · {link.variant}</Text>}
      {mode === 'remote' && clip && (
        <Text style={[U.small, { paddingHorizontal: 15, textAlign: 'center' }]}>
          <Text style={U.link} onPress={() => Linking.openURL(clip.url).catch(() => report('Kaynak açılamadı.'))}>
            {clip.title}
          </Text>{' '}
          · {clip.author} / wger ·{' '}
          <Text
            onPress={() =>
              Linking.openURL('https://creativecommons.org/licenses/by-sa/4.0/').catch(() => report('Lisans açılamadı.'))
            }
            style={U.link}
          >
            CC BY-SA 4.0
          </Text>
        </Text>
      )}
      <View style={[U.wrap, { paddingHorizontal: 14, alignItems: 'center' }]}>
        {mode !== 'preview' && <Chip text="Önizleme" onPress={() => select('preview')} active={false} />}
        {tabs
          .filter(([option]) => mode !== 'preview' || alternate || option !== start)
          .map(([option, name]) => (
            <Chip
              key={option}
              text={name}
              icon={
                option === 'steps'
                  ? 'images-outline'
                  : option === 'youtube' || option === 'women'
                    ? 'logo-youtube'
                    : 'play-circle-outline'
              }
              active={mode === option}
              onPress={() => select(option)}
            />
          ))}
        {Platform.OS !== 'web' && (
          <Button
            disabled={busy}
            small
            mode="quiet"
            busy={busy}
            label={own ? 'Klibi değiştir' : 'Klip ekle'}
            icon="videocam-outline"
            onPress={pick}
          />
        )}
        {!!own && <Action label="Cihazdaki klibi kaldır" name="trash-outline" onPress={remove} />}
      </View>
      {!!error && <Text style={U.danger}>{error}</Text>}
    </View>
  );
}
