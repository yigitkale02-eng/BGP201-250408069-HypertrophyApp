import { useEffect, useState } from 'react';
import { Image, View, Text, Pressable, useWindowDimensions } from 'react-native';
import { U, C } from '../constants/theme';
import { angles, loadPhotos, savePhoto, type Angle } from '../services/photos';
import { Icon, Sheet, Button } from './Ui';
import { PhotoSources } from './PhotoSources';
import { useAuth } from '../context/AuthContext';

export function PhotoStrip({ album }: { album: string }) {
  const { user } = useAuth();
  if (!user) return null;
  return <Album key={user.uid + album} uid={user.uid} date={album} />;
}

function Album({ uid, date }: { uid: string; date: string }) {
  const { height } = useWindowDimensions();
  const [photos, set] = useState<Partial<Record<Angle, string>>>({});
  const [angle, show] = useState<Angle>();
  const [draft, preview] = useState<string>();
  const [error, warn] = useState('');
  const [busy, wait] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [removing, confirm] = useState(false);
  useEffect(() => {
    let active = true;
    loadPhotos(uid, date)
      .then((value) => {
        if (active) set(value);
      })
      .catch(() => {
        if (active) warn('Fotoğraflar açılamadı.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [uid, date]);

  function select(next?: Angle) {
    if (busy || saving) return;
    show(next);
    preview(undefined);
    confirm(false);
    warn('');
  }
  async function save(uri: string | null) {
    if (!angle || busy || saving) return;
    warn('');
    setSaving(true);
    try {
      set(await savePhoto(uid, date, angle, uri));
      show(undefined);
      preview(undefined);
      confirm(false);
    } catch {
      warn('Fotoğraf kaydedilemedi. Cihazdaki boş alanı kontrol et.');
    } finally {
      setSaving(false);
    }
  }
  const current = angle ? photos[angle] : undefined;
  const image = draft ?? current;
  return (
    <View style={{ gap: 9 }}>
      <View style={U.row}>
        {angles.map((slot) => (
          <Pressable
            key={slot}
            accessibilityRole="button"
            accessibilityLabel={slot + ' fotoğraf'}
            disabled={loading}
            style={[U.fill, U.center, { gap: 6 }]}
            onPress={() => select(slot)}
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
                  borderStyle: photos[slot] ? 'solid' : 'dashed',
                  overflow: 'hidden',
                  backgroundColor: C.panel,
                },
              ]}
            >
              {photos[slot] ? (
                <Image
                  source={{ uri: photos[slot] }}
                  accessibilityLabel={slot + ' görünüm'}
                  style={{ width: '100%', height: '100%' }}
                />
              ) : (
                <Icon name="camera-outline" color={C.muted} />
              )}
            </View>
          </Pressable>
        ))}
      </View>
      <Text style={U.small}>Bir açı seçerek fotoğraf çek veya galeriden ekle. Görseller bu cihazda saklanır.</Text>
      {!angle && !!error && <Text style={U.danger}>{error}</Text>}
      <Sheet open={!!angle} close={() => select()} title={(angle ?? '') + ' görünüm'}>
        {angle && (
          <>
            {!!image && !busy && (
              <Image
                resizeMode="contain"
                accessibilityLabel={angle + ' fotoğraf önizlemesi'}
                source={{ uri: image }}
                style={{ height: Math.min(350, height * 0.4), width: '100%' }}
              />
            )}
            {draft ? (
              <>
                <Button label="Fotoğrafı kaydet" icon="checkmark" onPress={() => save(draft)} busy={saving} />
                <Button
                  label="Vazgeç"
                  mode="dark"
                  disabled={saving}
                  onPress={() => {
                    preview(undefined);
                    warn('');
                  }}
                />
              </>
            ) : removing ? (
              <>
                <Text style={U.text}>Bu açıdaki fotoğraf KaleFit’ten kaldırılsın mı? Galerideki aslı korunur.</Text>
                <Button label="Evet, kaldır" busy={saving} onPress={() => save(null)} />
                <Button label="Vazgeç" mode="dark" disabled={saving} onPress={() => confirm(false)} />
              </>
            ) : (
              <>
                <PhotoSources
                  purpose="progress"
                  busy={busy}
                  setBusy={wait}
                  onSelect={(uri) => {
                    warn('');
                    preview(uri);
                  }}
                />
                {!!current && !busy && (
                  <Button mode="quiet" label="Albümden kaldır" icon="trash-outline" onPress={() => confirm(true)} />
                )}
              </>
            )}
            {!!error && (
              <Text accessibilityRole="alert" style={U.danger}>
                {error}
              </Text>
            )}
          </>
        )}
      </Sheet>
    </View>
  );
}
