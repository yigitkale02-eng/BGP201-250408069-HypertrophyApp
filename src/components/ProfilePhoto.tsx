import { useEffect, useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { C, U } from '../constants/theme';
import { loadAvatar, pickAvatar, storeAvatar } from '../services/avatar';
import { Action, Button, Icon } from './Ui';

export function useProfilePhoto(uid?: string) {
  const [saved, setSaved] = useState('');
  const [selection, setDraft] = useState<string>();
  const draft = selection ?? saved;
  const [loading, setLoading] = useState(true);
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!uid) return;
    let active = true;
    loadAvatar(uid)
      .then((value) => {
        if (active) setSaved(value);
      })
      .catch(() => {
        if (active) setError('Profil fotoğrafı açılamadı. Yeni bir fotoğraf seçebilirsin.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [uid]);

  function change(uri: string) {
    setError('');
    setDraft(uri);
  }
  async function pick() {
    setPicking(true);
    setError('');
    try {
      const selected = await pickAvatar();
      if (selected) change(selected);
    } catch {
      setError('Fotoğraf açılamadı. Galeri iznini kontrol et veya başka bir fotoğraf seç.');
    } finally {
      setPicking(false);
    }
  }
  async function commit() {
    if (!uid || draft === saved) return;
    const uri = await storeAvatar(uid, draft);
    setSaved(uri);
    setDraft(undefined);
  }
  return {
    saved,
    draft,
    error,
    loading,
    picking,
    pick,
    commit,
    reset: () => {
      setDraft(undefined);
      setError('');
    },
    remove: () => change(''),
  };
}

export function ProfilePhoto({
  uri,
  name,
  size = 98,
  edit,
}: {
  uri: string;
  name: string;
  size?: number;
  edit?: () => void;
}) {
  const [failed, setFailed] = useState('');
  const shape = { width: size, height: size, borderRadius: size / 2 };
  const photo = (
    <View style={[U.center, shape, { backgroundColor: C.raised }]}>
      {uri && failed !== uri ? (
        <Image
          accessibilityLabel="Profil fotoğrafı"
          source={{ uri }}
          resizeMode="cover"
          style={shape}
          onError={() => setFailed(uri)}
        />
      ) : (
        <Text style={U.display}>{name.trim()[0]?.toLocaleUpperCase('tr') || '?'}</Text>
      )}
    </View>
  );
  if (!edit) return photo;
  return (
    <Pressable onPress={edit} accessibilityRole="button" accessibilityLabel="Profil fotoğrafını düzenle">
      {photo}
      <View
        style={[
          U.center,
          {
            position: 'absolute',
            bottom: 0,
            right: 0,
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: C.red,
            borderWidth: 2,
            borderColor: C.bg,
          },
        ]}
      >
        <Icon name="camera" size={17} />
      </View>
    </Pressable>
  );
}

export function PhotoEditor({
  photo,
  name,
  busy,
}: {
  photo: ReturnType<typeof useProfilePhoto>;
  name: string;
  busy: boolean;
}) {
  return (
    <View style={{ gap: 6 }}>
      <View style={[U.row, { gap: 14 }]}>
        <ProfilePhoto uri={photo.draft} name={name} size={74} />
        <View style={[U.fill, { gap: 6 }]}>
          <View style={U.row}>
            <Button
              small
              mode="dark"
              icon="images-outline"
              style={U.fill}
              label={photo.draft ? 'Fotoğrafı değiştir' : 'Fotoğraf ekle'}
              busy={photo.picking || photo.loading}
              disabled={busy}
              onPress={photo.pick}
            />
            {!!photo.draft && !busy && !photo.picking && (
              <Action name="trash-outline" color={C.link} label="Fotoğrafı kaldır" onPress={photo.remove} />
            )}
          </View>
          <Text style={U.small}>Yalnızca bu cihazda saklanır.</Text>
        </View>
      </View>
      {!!photo.error && <Text style={U.danger}>{photo.error}</Text>}
    </View>
  );
}
