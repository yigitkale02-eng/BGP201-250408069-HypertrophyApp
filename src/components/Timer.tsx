import { useEffect, useState, useRef } from 'react';
import { Text, View } from 'react-native';
import { useAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { clock } from '../constants/labels';
import { U, C } from '../constants/theme';
import { Action } from './Ui';
export function Timer({ start, until, change }: { start: number; until: number; change: (end: number) => void }) {
  const [now, tick] = useState(() => Date.now()),
    [sound, mute] = useState(true);
  const done = useRef(until <= now ? until : 0);
  const player = useAudioPlayer(require('../../assets/timer-beep.wav'));
  useEffect(() => {
    const t = setInterval(() => tick(Date.now()), 500);
    return () => clearInterval(t);
  }, []);
  const remaining = Math.max(0, Math.round((until - now) / 1000));
  useEffect(() => {
    if (until && remaining === 0 && done.current !== until) {
      done.current = until;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
      if (sound)
        player
          .seekTo(0)
          .then(() => player.play())
          .catch(() => undefined);
    }
  }, [remaining, sound, until, player]);
  return (
    <View style={U.between}>
      <View>
        <Text style={U.note}>SÜRE</Text>
        <Text style={U.num}>{clock(Math.max(0, (now - start) / 1000))}</Text>
      </View>
      <View style={U.row}>
        <Action
          name="remove-circle-outline"
          label="15 saniye azalt"
          onPress={() => change(remaining <= 15 ? 0 : until - 15000)}
        />
        <View>
          <Text style={U.note}>DİNLENME</Text>
          <Text style={[U.num, { color: remaining ? C.link : C.muted }]} onPress={() => change(0)}>
            {clock(remaining)}
          </Text>
        </View>
        <Action
          name="add-circle-outline"
          label="15 saniye ekle"
          onPress={() => change(Math.max(Date.now(), until) + 15000)}
        />
      </View>
      <Action
        name={sound ? 'volume-high-outline' : 'volume-mute-outline'}
        label="Sesi değiştir"
        onPress={() => mute(!sound)}
      />
    </View>
  );
}
