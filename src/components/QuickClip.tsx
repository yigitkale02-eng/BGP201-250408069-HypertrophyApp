import { useEffect, type ReactNode } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useEvent } from 'expo';
import { VideoView, useVideoPlayer } from 'expo-video';
import { C, U } from '../constants/theme';
import { Icon } from './Ui';

const variants: Record<string, string> = {
  'kf-hangpowercleanpushpress': 'Tek kol dambıl varyasyonu',
  'kf-singlelegglutefocusedextension': '45° dambıl varyasyonu',
};

export function QuickClip({
  id,
  source,
  height,
  children,
}: {
  id: string;
  source: number | string;
  height: number;
  children: ReactNode;
}) {
  const player = useVideoPlayer(source, (p) => {
    p.loop = true;
    p.muted = true;
  });
  const { status } = useEvent(player, 'statusChange', { status: player.status });
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });
  useEffect(() => {
    player.play();
  }, [player]);
  if (status === 'error') return <>{children}</>;
  return (
    <View style={{ height, backgroundColor: C.bg, alignItems: 'center' }}>
      <View pointerEvents="none" style={{ height, width: '100%', overflow: 'hidden' }}>
        <VideoView
          player={player}
          surfaceType="textureView"
          nativeControls={false}
          contentFit="contain"
          style={{ width: '100%', height, minHeight: 0 }}
        />
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={isPlaying ? 'Önizlemeyi duraklat' : 'Önizlemeyi oynat'}
        onPress={(event) => {
          event.stopPropagation();
          if (player.playing) player.pause();
          else player.play();
        }}
        style={[
          U.row,
          {
            position: 'absolute',
            left: 9,
            top: 8,
            backgroundColor: C.veil,
            borderRadius: 20,
            paddingHorizontal: 12,
            minHeight: 40,
            gap: 6,
          },
        ]}
      >
        <Icon name={isPlaying ? 'pause' : 'play'} size={14} />
        <Text style={[U.small, { color: C.white }]}>{variants[id] ?? 'Kısa önizleme'}</Text>
      </Pressable>
    </View>
  );
}
