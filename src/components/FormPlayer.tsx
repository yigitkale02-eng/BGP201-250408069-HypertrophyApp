import { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Text, View, Image, Pressable } from 'react-native';
import { useEvent } from 'expo';
import { VideoView, useVideoPlayer } from 'expo-video';
import { C, U } from '../constants/theme';
import { Button, Action } from './Ui';
import { FormEmbed } from './FormEmbed';
import { resolveForm, videoUrl, type FormLink } from '../services/formVideo';

export function YoutubeForm({
  link,
  height,
  caption,
  offline,
}: {
  link: FormLink;
  height: number;
  caption?: string;
  offline?: () => void;
}) {
  const [code, setCode] = useState(''),
    [error, setError] = useState(false);
  const [playing, play] = useState(false);
  const [noPoster, hidePoster] = useState(false);
  const { kinetic, video } = link;
  useEffect(() => {
    if (!playing) return;
    const controller = new AbortController();
    resolveForm({ kinetic, video }, controller.signal)
      .then((id) => {
        if (!controller.signal.aborted) setCode(id);
      })
      .catch(() => setError(true));
    return () => controller.abort();
  }, [kinetic, video, playing]);
  return (
    <View style={{ gap: 6 }}>
      {!playing ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Form videosunu oynat"
          style={[U.center, { height, backgroundColor: C.bg }]}
          onPress={() => play(true)}
        >
          {!noPoster && (
            <Image
              source={{ uri: 'https://i.ytimg.com/vi/' + video + '/hqdefault.jpg' }}
              style={{ position: 'absolute', width: '100%', height }}
              resizeMode="contain"
              onError={() => hidePoster(true)}
            />
          )}
          <View
            style={[U.row, { backgroundColor: C.red, paddingHorizontal: 18, paddingVertical: 11, borderRadius: 25 }]}
          >
            <Text style={U.label}>▶ {caption === 'Kadın eğitmen' ? 'Kadın eğitmeni izle' : 'Formu izle'}</Text>
          </View>
          {noPoster && <Text style={[U.small, { marginTop: 12 }]}>Bu video için internet bağlantısı gerekir.</Text>}
        </Pressable>
      ) : code ? (
        <FormEmbed code={code} height={height} />
      ) : (
        <View style={[U.center, { height }]}>
          {!error && <ActivityIndicator color={C.red} />}
          <Text style={U.small}>{error ? 'Bağlantı açılamadı.' : 'Video hazırlanıyor…'}</Text>
        </View>
      )}
      <View style={[U.between, { paddingHorizontal: 14 }]}>
        {offline ? (
          <Button label="Cihazdaki HD" small icon="play" onPress={offline} />
        ) : (
          <Text style={[U.small, U.fill]}>{caption ?? (link.kinetic ? 'Kinetic.place · YouTube' : 'YouTube')}</Text>
        )}
        <Button
          label="YouTube’da aç"
          small
          mode="dark"
          icon="open-outline"
          onPress={() => Linking.openURL(videoUrl(code || link.video)).catch(() => setError(true))}
        />
      </View>
      {error && !!code && <Text style={U.danger}>Bağlantı açılamadı.</Text>}
    </View>
  );
}

// Expo's native player exposes playback speed as a writable property.
function changeSpeed(player: import('expo-video').VideoPlayer, speed: number) {
  player.playbackRate = speed;
}

export function FormPlayer({
  source,
  height,
  label,
  retry,
}: {
  source: number | string;
  height: number;
  label: string;
  retry: () => void;
}) {
  const player = useVideoPlayer(source, (p) => {
    p.loop = true;
    p.muted = true;
  });
  const { status } = useEvent(player, 'statusChange', { status: player.status });
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });
  const [slow, setSlow] = useState(false);
  const [late, setLate] = useState(false);
  useEffect(() => {
    player.play();
  }, [player]);
  useEffect(() => {
    if (status === 'readyToPlay' || status === 'error') return;
    const t = setTimeout(() => setLate(true), 15000);
    return () => clearTimeout(t);
  }, [status]);
  if (status === 'error' || (late && status !== 'readyToPlay'))
    return (
      <View style={[U.center, { height, gap: 10, padding: 16 }]}>
        <Text style={U.small}>Video yüklenemedi.</Text>
        <Button small icon="refresh" label="Tekrar dene" onPress={retry} />
      </View>
    );
  return (
    <View>
      <View style={{ height, backgroundColor: C.bg }}>
        <VideoView
          player={player}
          style={{ width: '100%', height, minHeight: 0 }}
          surfaceType="textureView"
          nativeControls
          contentFit="contain"
          fullscreenOptions={{ enable: true }}
        />
        {status === 'loading' && (
          <View pointerEvents="none" style={{ position: 'absolute', top: 8, left: 10 }}>
            <ActivityIndicator color={C.red} />
          </View>
        )}
      </View>
      <View style={[U.row, { paddingHorizontal: 12, backgroundColor: C.top, minHeight: 48, gap: 4 }]}>
        <Action
          name={isPlaying ? 'pause' : 'play'}
          label={isPlaying ? 'Videoyu duraklat' : 'Videoyu sürdür'}
          onPress={() => (player.playing ? player.pause() : player.play())}
        />
        <Action
          name="refresh"
          label="Baştan oynat"
          onPress={() => {
            player.replay();
          }}
        />
        <Text numberOfLines={1} style={[U.small, U.fill, { marginLeft: 5 }]}>
          {label}
        </Text>
        <Button
          label={slow ? '0,5×' : '1×'}
          small
          mode={slow ? 'outline' : 'dark'}
          icon="speedometer-outline"
          onPress={() => {
            changeSpeed(player, slow ? 1 : 0.5);
            setSlow(!slow);
          }}
        />
      </View>
    </View>
  );
}
