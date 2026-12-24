import { useEffect, useState } from 'react';
import { Image, View, Text, Pressable } from 'react-native';
import { U, C } from '../constants/theme';
import { readLocal, writeLocal } from '../services/local';
import { pickPhoto } from '../services/photos';
import { Icon, Sheet, Button } from './Ui';
import { useAuth } from '../context/AuthContext';
export function PhotoStrip({ album }: { album: string }) {
  const { user } = useAuth();
  const key = 'photo.' + user?.uid + '.' + album;
  const [photos, set] = useState<Record<string, string>>({}),
    [error, warn] = useState(''),
    [index, show] = useState('');
  useEffect(() => {
    let live = true;
    readLocal<Record<string, string>>(key, {})
      .then((v) => {
        if (live) set(v);
      })
      .catch(() => warn('Fotoğraflar açılamadı.'));
    return () => {
      live = false;
    };
  }, [key]);
  async function change(slot: string, remove = false) {
    try {
      warn('');
      const uri = remove ? '' : await pickPhoto();
      if (uri === null) return;
      const next = { ...photos, [slot]: uri };
      await writeLocal(key, next);
      set(next);
      show('');
    } catch (e) {
      warn(e instanceof Error ? e.message : 'Görsel kaydedilemedi.');
    }
  }
  return (
    <View style={{ gap: 9 }}>
      <View style={U.row}>
        {['Ön', 'Yan', 'Arka'].map((slot) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={slot + ' fotoğraf'}
            key={slot}
            onPress={() => (photos[slot] ? show(slot) : change(slot))}
            style={[U.fill, U.center, { gap: 6 }]}
          >
            <Text style={U.small}>{slot}</Text>
            <View
              style={[
                U.center,
                {
                  height: 118,
                  width: '100%',
                  borderWidth: 1,
                  borderRadius: 10,
                  borderColor: C.faint,
                  borderStyle: 'dashed',
                  overflow: 'hidden',
                },
              ]}
            >
              {photos[slot] ? (
                <Image source={{ uri: photos[slot] }} style={{ width: '100%', height: '100%' }} />
              ) : (
                <Icon name="image-outline" color={C.muted} />
              )}
            </View>
          </Pressable>
        ))}
      </View>
      <Text style={U.small}>Fotoğraflar yalnızca bu cihazda kalır.</Text>
      {!!error && <Text style={U.danger}>{error}</Text>}
      <Sheet open={!!index} close={() => show('')} title={index + ' görünüm'}>
        <Image resizeMode="contain" source={{ uri: photos[index] }} style={{ height: 370, width: '100%' }} />
        <Button mode="dark" label="Değiştir" onPress={() => change(index)} />
        <Button mode="quiet" label="Albümden kaldır" onPress={() => change(index, true)} />
      </Sheet>
    </View>
  );
}
